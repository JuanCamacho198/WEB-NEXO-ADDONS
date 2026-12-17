import { describe, expect, it } from 'vitest';
import { PER_VISITOR_PER_DAY, TOTAL_PER_DAY } from '../handlers';
import { DAY, MANIFEST_URL, bookManifest, catalogBody, createWorld, details } from './helpers';

const rows = (world: ReturnType<typeof createWorld>, sql: string) =>
  world.db.raw.prepare(sql).all() as Record<string, unknown>[];

describe('config and fail-closed behaviour', () => {
  it('reports enabled only with site key, secret and database', async () => {
    const ok = await createWorld().call('/api/config');
    expect(await ok.json()).toEqual({ submissionsEnabled: true, turnstileSiteKey: 'site-key' });
    for (const missing of [
      { TURNSTILE_SITE_KEY: '' },
      { TURNSTILE_SECRET_KEY: undefined },
      { DB: undefined },
    ]) {
      const world = createWorld(missing);
      expect(await (await world.call('/api/config')).json()).toEqual({
        submissionsEnabled: false,
        turnstileSiteKey: null,
      });
      const response = await world.publish();
      expect(response.status).toBe(503);
      expect(await world.errorCode(response.clone())).toBe('SUBMISSIONS_DISABLED');
      const check = await world.call('/api/check', { method: 'POST', json: { url: MANIFEST_URL } });
      expect(check.status).toBe(503);
    }
  });

  it('lists nothing when the database is unbound and 404s unknown paths', async () => {
    const world = createWorld({ DB: undefined });
    expect(await (await world.call('/api/addons')).json()).toEqual({ addons: [] });
    const unknown = await world.call('/api/nope');
    expect(unknown.status).toBe(404);
    expect(await world.errorCode(unknown)).toBe('NOT_FOUND');
  });
});

describe('publishing', () => {
  it('lists the addon at once and never stores the raw key or IP', async () => {
    const world = createWorld();
    const response = await world.publish(undefined, '198.51.100.9');
    expect(response.status).toBe(201);
    const { addon, manageKey } = (await response.json()) as {
      addon: Record<string, unknown>;
      manageKey: string;
    };
    expect(addon).toMatchObject({
      id: 'com.example.books',
      name: 'Example Books',
      license: 'MIT',
      resources: ['catalog', 'meta'],
      catalogNames: ['Popular'],
      configureUrl: null,
      installUrl: MANIFEST_URL,
    });
    expect(manageKey).toMatch(/^[A-Za-z0-9_-]{43}$/);

    const dump = JSON.stringify(rows(world, 'SELECT * FROM addons'));
    expect(dump).not.toContain(manageKey);
    expect(dump).not.toContain('198.51.100.9');
    expect(JSON.stringify(rows(world, 'SELECT * FROM publish_log'))).not.toContain('198.51.100.9');

    const list = await world.call('/api/addons');
    expect(list.headers.get('cache-control')).toBe('public, max-age=60');
    expect(((await list.json()) as { addons: unknown[] }).addons).toHaveLength(1);
    const one = await world.call('/api/addons/com.example.books');
    expect(one.status).toBe(200);
  });

  it('prefers the manifest license over the form', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, bookManifest({ nexo: { license: 'GPL-3.0' } }));
    const response = await world.publish({ details: details({ license: undefined }) });
    expect(response.status).toBe(201);
    expect(((await response.json()) as { addon: { license: string } }).addon.license).toBe(
      'GPL-3.0',
    );
  });

  it('requires a license when the manifest has none', async () => {
    const world = createWorld();
    const response = await world.publish({ details: details({ license: '' }) });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: 'FIELDS_INVALID', fields: ['license'] },
    });
  });

  it('lists every invalid field and rejects unknown enum values', async () => {
    const world = createWorld();
    const response = await world.publish({
      details: details({
        author: '',
        category: 'weapons',
        languages: ['es', 'xx'],
        description: {},
      }),
    });
    const body = (await response.json()) as { error: { code: string; fields: string[] } };
    expect(body.error.code).toBe('FIELDS_INVALID');
    expect(body.error.fields.sort()).toEqual(['author', 'category', 'description', 'languages']);
    for (const languages of [['multi', 'es'], ['es', 'es'], [], ['es', 'en', 'multi', 'es']]) {
      const r = await world.publish({ details: details({ languages }) });
      expect(await world.errorCode(r)).toBe('FIELDS_INVALID');
    }
    expect(rows(world, 'SELECT id FROM addons')).toEqual([]);
  });

  it('sanitises stranger text and enforces limits', async () => {
    const world = createWorld();
    const response = await world.publish({
      details: details({
        author: '  A\u202ena\u0000\u200b  \n Ｘ ',
        description: { es: 'ﬁne\u0007 text\u2066!' },
      }),
    });
    const { addon } = (await response.json()) as {
      addon: { author: string; description: { es: string } };
    };
    expect(addon.author).toBe('Ana X');
    expect(addon.description.es).toBe('fine text!');

    const long = await world.publish({
      details: details({ description: { es: 'x'.repeat(301) } }),
    });
    expect(await long.json()).toMatchObject({ error: { fields: ['description'] } });
  });

  it('rejects bad bodies, missing consent, and foreign origins', async () => {
    const world = createWorld();
    const raw = (body: string, type = 'application/json') =>
      world.call('/api/addons', { method: 'POST', body, headers: { 'content-type': type } });
    for (const response of [
      await raw('not json'),
      await raw('[]'),
      await raw('{}', 'text/plain'),
      await raw(JSON.stringify({ pad: 'x'.repeat(17 * 1024) })),
      await world.publish({ acceptedResponsibility: false }),
      await world.publish({ acceptedResponsibility: undefined }),
    ]) {
      expect(await world.errorCode(response)).toBe('FIELDS_INVALID');
    }
    const foreign = await world.call('/api/check', {
      method: 'POST',
      json: { url: MANIFEST_URL },
      headers: { origin: 'https://evil.example' },
    });
    expect(foreign.status).toBe(403);
    const same = await world.call('/api/check', {
      method: 'POST',
      json: { url: MANIFEST_URL },
      headers: { origin: 'https://addons.test' },
    });
    expect(same.status).toBe(200);
  });

  it('fails on a bad or missing captcha token, before fetching the manifest', async () => {
    const world = createWorld();
    expect(await world.errorCode(await world.publish({ turnstileToken: 'bad-token' }))).toBe(
      'CAPTCHA_FAILED',
    );
    expect(await world.errorCode(await world.publish({ turnstileToken: '' }))).toBe(
      'CAPTCHA_FAILED',
    );
    expect(world.calls).not.toContain(MANIFEST_URL);
    expect(rows(world, 'SELECT id FROM addons')).toEqual([]);
  });

  it('stores the visitor as an HMAC hex digest', async () => {
    const world = createWorld();
    await world.publish(undefined, '198.51.100.9');
    const visitor = rows(world, 'SELECT visitor_key FROM addons')[0].visitor_key as string;
    expect(visitor).toMatch(/^[0-9a-f]{64}$/);
  });

  it('limits a visitor to 5 publishes a day, and 100 in total', async () => {
    const world = createWorld();
    for (let i = 0; i < PER_VISITOR_PER_DAY; i += 1) {
      const url = `https://a${i}.example.com/manifest.json`;
      world.serve(
        url,
        bookManifest({
          id: `com.example.a${i}`,
          name: `Addon ${i}`,
          catalogs: [],
          resources: ['stream'],
        }),
      );
      expect((await world.publish({ url })).status).toBe(201);
    }
    const sixth = 'https://a6.example.com/manifest.json';
    world.serve(
      sixth,
      bookManifest({ id: 'com.example.a6', name: 'Addon 6', catalogs: [], resources: ['stream'] }),
    );
    const blocked = await world.publish({ url: sixth });
    expect(blocked.status).toBe(429);
    expect(await world.errorCode(blocked)).toBe('RATE_LIMITED');

    world.clock.now += DAY + 1000;
    expect((await world.publish({ url: sixth })).status).toBe(201);

    const raw = world.db.raw;
    const insert = raw.prepare('INSERT INTO publish_log (visitor_key, created_at) VALUES (?, ?)');
    for (let i = 0; i < TOTAL_PER_DAY; i += 1) {
      insert.run(`other-${i}`, new Date(world.clock.now).toISOString());
    }
    const another = 'https://b.example.com/manifest.json';
    world.serve(
      another,
      bookManifest({ id: 'com.example.b', name: 'Other', catalogs: [], resources: ['stream'] }),
    );
    expect(await world.errorCode(await world.publish({ url: another }, '198.51.100.77'))).toBe(
      'RATE_LIMITED',
    );
  });

  it('deleting a listing does not reset the daily allowance', async () => {
    const world = createWorld();
    const { manageKey } = (await (await world.publish()).json()) as { manageKey: string };
    await world.call('/api/addons/com.example.books', {
      method: 'DELETE',
      headers: { authorization: `Bearer ${manageKey}` },
    });
    expect(rows(world, 'SELECT * FROM publish_log')).toHaveLength(1);
  });

  it('maps a lost race on the id to ID_TAKEN and on the URL to URL_TAKEN', async () => {
    const racer = (world: ReturnType<typeof createWorld>, id: string, url: string) =>
      world.routes.set('https://addon.example.com/catalog/book/popular.json', () => {
        world.db.raw
          .prepare(
            `INSERT INTO addons (id, name, version, author, license, category, languages, install_url,
               resources, catalog_names, manage_key_hash, published_at, updated_at, last_checked_at)
             VALUES (?, 'Rival', '1', 'x', 'x', 'wikis', '["es"]', ?, '[]', '[]', 'h', 't', 't', 't')`,
          )
          .run(id, url);
        return Response.json(catalogBody);
      });
    const byId = createWorld();
    racer(byId, 'COM.EXAMPLE.BOOKS', 'https://rival.example.com/m.json');
    expect(await byId.errorCode(await byId.publish())).toBe('ID_TAKEN');
    const byUrl = createWorld();
    racer(byUrl, 'rival', MANIFEST_URL);
    expect(await byUrl.errorCode(await byUrl.publish())).toBe('URL_TAKEN');
    expect(rows(byUrl, 'SELECT id FROM addons')).toHaveLength(1);
  });

  it('applies the write rate limiter and answers RATE_LIMITED with retry-after', async () => {
    const world = createWorld({ WRITE_LIMITER: { limit: async () => ({ success: false }) } });
    const response = await world.publish();
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('60');
  });
});

describe('manage key', () => {
  async function published() {
    const world = createWorld();
    const { manageKey } = (await (await world.publish()).json()) as { manageKey: string };
    const auth = (key: string | null): { headers: Record<string, string> } => ({
      headers: key ? { authorization: `Bearer ${key}` } : {},
    });
    return { world, manageKey, auth };
  }

  it('rejects a wrong or missing key and accepts the right one', async () => {
    const { world, manageKey, auth } = await published();
    const body = { details: details({ author: 'Bea' }) };
    for (const key of ['wrong', null, manageKey.slice(1)]) {
      const response = await world.call('/api/addons/com.example.books', {
        method: 'PATCH',
        json: body,
        ...auth(key),
      });
      expect(response.status).toBe(401);
      expect(await world.errorCode(response)).toBe('MANAGE_KEY_INVALID');
    }
    world.clock.now += 1000;
    const patched = await world.call('/api/addons/com.example.books', {
      method: 'PATCH',
      json: body,
      ...auth(manageKey),
    });
    expect(patched.status).toBe(200);
    expect(await patched.json()).toMatchObject({ addon: { author: 'Bea' } });
    expect(rows(world, 'SELECT updated_at FROM addons')[0].updated_at).toBe(
      new Date(world.clock.now).toISOString(),
    );
  });

  it('deletes the row, freeing the id and the URL', async () => {
    const { world, manageKey, auth } = await published();
    const gone = await world.call('/api/addons/com.example.books', {
      method: 'DELETE',
      ...auth(manageKey),
    });
    expect(gone.status).toBe(204);
    expect(rows(world, 'SELECT id FROM addons')).toEqual([]);
    expect((await world.publish()).status).toBe(201);
  });

  it('answers NOT_FOUND for unknown, hidden and removed addons', async () => {
    const { world, manageKey, auth } = await published();
    const attempt = () =>
      world.call('/api/addons/com.example.books', { method: 'DELETE', ...auth(manageKey) });
    expect(
      (await world.call('/api/addons/missing', { method: 'DELETE', ...auth(manageKey) })).status,
    ).toBe(404);
    for (const status of ['hidden', 'removed']) {
      world.db.raw.exec(`UPDATE addons SET status = '${status}'`);
      expect((await attempt()).status).toBe(404);
    }
    expect((await world.call('/api/addons/com.example.books')).status).toBe(404);
  });
});

describe('reports', () => {
  const report = (world: ReturnType<typeof createWorld>, ip: string, token = 'ok-token') =>
    world.call('/api/addons/com.example.books/reports', {
      method: 'POST',
      ip,
      json: { reason: 'broken', note: ' it  \u202e fails ', turnstileToken: token },
    });
  const status = (world: ReturnType<typeof createWorld>) =>
    rows(world, 'SELECT status FROM addons')[0].status;

  it('hides an addon after 3 distinct visitors', async () => {
    const world = createWorld();
    await world.publish();
    world.clock.now += 1000;
    expect((await report(world, '203.0.113.1')).status).toBe(202);
    await report(world, '203.0.113.2');
    expect(status(world)).toBe('visible');
    await report(world, '203.0.113.3');
    expect(status(world)).toBe('hidden');
    expect(rows(world, 'SELECT note FROM reports')[0].note).toBe('it fails');
    expect((await world.call('/api/addons')).status).toBe(200);
    expect(
      ((await (await world.call('/api/addons')).json()) as { addons: unknown[] }).addons,
    ).toEqual([]);
  });

  it('counts the same visitor once, and requires a captcha', async () => {
    const world = createWorld();
    await world.publish();
    world.clock.now += 1000;
    for (let i = 0; i < 3; i += 1) {
      world.clock.now += 1000;
      expect((await report(world, '203.0.113.1')).status).toBe(202);
    }
    expect(status(world)).toBe('visible');
    expect(rows(world, 'SELECT * FROM reports')).toHaveLength(1);
    const failed = await report(world, '203.0.113.9', 'bad-token');
    expect(await world.errorCode(failed)).toBe('CAPTCHA_FAILED');
  });

  it('only counts reports made since the last review', async () => {
    const world = createWorld();
    await world.publish();
    for (const ip of ['1', '2']) {
      world.clock.now += 1000;
      await report(world, `203.0.113.${ip}`);
    }
    world.clock.now += 1000;
    world.db.raw.exec(
      `UPDATE addons SET reviewed_at = '${new Date(world.clock.now).toISOString()}'`,
    );
    world.clock.now += 1000;
    await report(world, '203.0.113.3');
    expect(status(world)).toBe('visible');
  });

  it('validates the reason and 404s on unknown addons', async () => {
    const world = createWorld();
    await world.publish();
    const bad = await world.call('/api/addons/com.example.books/reports', {
      method: 'POST',
      json: { reason: 'spam', turnstileToken: 'ok-token' },
    });
    expect(await world.errorCode(bad)).toBe('FIELDS_INVALID');
    const missing = await world.call('/api/addons/nope/reports', {
      method: 'POST',
      json: { reason: 'other', turnstileToken: 'ok-token' },
    });
    expect(missing.status).toBe(404);
  });
});

describe('client network key', () => {
  const sybil = (world: ReturnType<typeof createWorld>, ip: string) =>
    world.call('/api/addons/com.example.books/reports', {
      method: 'POST',
      ip,
      json: { reason: 'broken', turnstileToken: 'ok-token' },
    });

  it('treats a whole IPv6 /64 as one visitor for reports', async () => {
    const world = createWorld();
    await world.publish();
    world.clock.now += 1000;
    for (const ip of ['2001:db8:1:2::1', '2001:db8:1:2:aaaa:bbbb:cccc:dddd', '2001:0DB8:1:2::9']) {
      world.clock.now += 1000;
      expect((await sybil(world, ip)).status).toBe(202);
    }
    expect(rows(world, 'SELECT status FROM addons')[0].status).toBe('visible');
    expect(rows(world, 'SELECT * FROM reports')).toHaveLength(1);
  });

  it('still tells different /64 prefixes apart, and maps IPv4-mapped addresses to IPv4', async () => {
    const world = createWorld();
    await world.publish();
    world.clock.now += 1000;
    for (const ip of ['2001:db8:1:2::1', '2001:db8:1:3::1', '::ffff:198.51.100.4']) {
      world.clock.now += 1000;
      await sybil(world, ip);
    }
    expect(rows(world, 'SELECT status FROM addons')[0].status).toBe('hidden');
    const mapped = createWorld();
    await mapped.publish(undefined, '::ffff:198.51.100.4');
    const plain = createWorld();
    await plain.publish(undefined, '198.51.100.4');
    expect(rows(mapped, 'SELECT visitor_key FROM addons')[0].visitor_key).toBe(
      rows(plain, 'SELECT visitor_key FROM addons')[0].visitor_key,
    );
  });

  it('keys both rate limiters by the normalised network and sends the real IP to Turnstile', async () => {
    const keys: string[] = [];
    const limiter = {
      limit: async ({ key }: { key: string }) => (keys.push(key), { success: true }),
    };
    const world = createWorld({ CHECK_LIMITER: limiter, WRITE_LIMITER: limiter });
    await world.call('/api/check', {
      method: 'POST',
      ip: '2001:db8:1:2::77',
      json: { url: MANIFEST_URL },
    });
    await world.publish(undefined, '2001:db8:1:2:1:2:3:4');
    expect(keys).toEqual([keys[0], keys[0]]);
    expect(keys[0]).not.toContain('77');
    expect(keys[0]).not.toBe('unknown');
  });
});
