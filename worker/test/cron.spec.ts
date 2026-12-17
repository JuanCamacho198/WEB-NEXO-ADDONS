import { describe, expect, it } from 'vitest';
import { BATCH_SIZE, OFFLINE_AFTER_MS, runRefresh } from '../cron';
import { DAY, MANIFEST_URL, bookManifest, createWorld, details, type World } from './helpers';

const row = (world: World, id = 'com.example.books') =>
  world.db.raw.prepare('SELECT * FROM addons WHERE id = ?').get(id) as Record<string, unknown>;

async function listed(manifest: Record<string, unknown> = bookManifest()) {
  const world = createWorld();
  world.serve(MANIFEST_URL, manifest);
  expect((await world.publish()).status).toBe(201);
  world.clock.now += DAY + 1000;
  return world;
}

describe('hourly refresh', () => {
  it('skips addons checked in the last 24 hours', async () => {
    const world = await listed();
    world.clock.now -= 2000;
    expect(await runRefresh(world.deps)).toMatchObject({ checked: 0 });
  });

  it('keeps updated_at when nothing changed, and moves it when the version changes', async () => {
    const world = await listed();
    const published = row(world).updated_at;
    await runRefresh(world.deps);
    expect(row(world).updated_at).toBe(published);
    expect(row(world).last_checked_at).toBe(new Date(world.clock.now).toISOString());

    world.clock.now += DAY + 1000;
    world.serve(MANIFEST_URL, bookManifest({ version: '2.0.0', name: 'Example Books II' }));
    await runRefresh(world.deps);
    expect(row(world)).toMatchObject({
      version: '2.0.0',
      name: 'Example Books II',
      status: 'visible',
      updated_at: new Date(world.clock.now).toISOString(),
    });
  });

  it('goes offline after 7 failing days and recovers by itself', async () => {
    const world = await listed();
    world.routes.set(MANIFEST_URL, () => new Response('down', { status: 503 }));
    const firstFailure = new Date(world.clock.now).toISOString();
    await runRefresh(world.deps);
    expect(row(world)).toMatchObject({ status: 'visible', failing_since: firstFailure });

    world.clock.now += OFFLINE_AFTER_MS - DAY;
    await runRefresh(world.deps);
    expect(row(world).status).toBe('visible');

    world.clock.now += DAY + 1000;
    await runRefresh(world.deps);
    expect(row(world)).toMatchObject({ status: 'offline', failing_since: firstFailure });
    expect(
      ((await (await world.call('/api/addons')).json()) as { addons: unknown[] }).addons,
    ).toEqual([]);

    world.clock.now += DAY + 1000;
    world.serve(MANIFEST_URL, bookManifest());
    await runRefresh(world.deps);
    expect(row(world)).toMatchObject({ status: 'visible', failing_since: null });
  });

  it('hides on a changed id, an adult hint or a name that now collides with a verified addon', async () => {
    for (const change of [
      { id: 'com.example.other' },
      { behaviorHints: { adult: true } },
      { name: 'Standard Ebooks' },
    ]) {
      const world = await listed();
      world.serve(MANIFEST_URL, bookManifest(change));
      await runRefresh(world.deps);
      expect(row(world).status).toBe('hidden');
    }
  });

  it('hides an addon that stops serving books', async () => {
    const world = await listed();
    world.serve(
      MANIFEST_URL,
      bookManifest({ types: ['movie'], catalogs: [], resources: ['stream'] }),
    );
    await runRefresh(world.deps);
    expect(row(world).status).toBe('hidden');
  });

  it('never brings hidden or removed addons back, nor re-checks them', async () => {
    const world = await listed();
    for (const status of ['hidden', 'removed']) {
      world.db.raw.exec(`UPDATE addons SET status = '${status}'`);
      world.calls.length = 0;
      expect(await runRefresh(world.deps)).toMatchObject({ checked: 0 });
      expect(row(world).status).toBe(status);
      expect(world.calls).toEqual([]);
    }
  });

  it('isolates failures inside a batch and takes the oldest 10', async () => {
    const world = createWorld();
    const insert = world.db.raw.prepare(
      `INSERT INTO addons (id, name, version, author, license, category, languages, install_url,
         resources, catalog_names, manage_key_hash, published_at, updated_at, last_checked_at)
       VALUES (?, ?, '1', 'x', 'x', 'wikis', '["es"]', ?, '["stream"]', '[]', 'h', ?, ?, ?)`,
    );
    for (let i = 0; i < 12; i += 1) {
      const url = `https://h${i}.example.com/manifest.json`;
      const checked = new Date(Date.parse('2026-11-01T00:00:00Z') + i * 1000).toISOString();
      insert.run(`id${i}`, `Addon ${i}`, url, checked, checked, checked);
      if (i === 3)
        world.routes.set(url, () => {
          throw new TypeError('boom');
        });
      else if (i === 4) world.serve(url, 'not a manifest');
      else
        world.serve(
          url,
          bookManifest({ id: `id${i}`, name: `Addon ${i}`, catalogs: [], resources: ['stream'] }),
        );
    }
    const result = await runRefresh(world.deps);
    expect(result.checked).toBe(BATCH_SIZE);
    const states = world.db.raw
      .prepare('SELECT id, failing_since, last_checked_at FROM addons ORDER BY id')
      .all();
    const touched = states.filter(
      (s) => s.last_checked_at === new Date(world.clock.now).toISOString(),
    );
    expect(touched).toHaveLength(BATCH_SIZE);
    expect(states.find((s) => s.id === 'id3')?.failing_since).not.toBeNull();
    expect(states.find((s) => s.id === 'id4')?.failing_since).not.toBeNull();
    expect(states.find((s) => s.id === 'id5')?.failing_since).toBeNull();
    expect(states.find((s) => s.id === 'id11')?.last_checked_at).not.toBe(
      new Date(world.clock.now).toISOString(),
    );
  });

  it('purges visitor keys, reports and logs older than 30 days', async () => {
    const world = await listed();
    world.clock.now += 31 * DAY;
    world.db.raw.exec(
      `INSERT INTO reports VALUES ('com.example.books', 'v', 'other', NULL, '${new Date(world.clock.now - 40 * DAY).toISOString()}')`,
    );
    await runRefresh(world.deps);
    expect(row(world).visitor_key).toBeNull();
    expect(world.db.raw.prepare('SELECT * FROM reports').all()).toEqual([]);
    expect(world.db.raw.prepare('SELECT * FROM publish_log').all()).toEqual([]);
  });
});

describe('refresh races and poison rows', () => {
  it('does not resurrect an addon hidden or removed while its refresh was in flight', async () => {
    for (const status of ['hidden', 'removed']) {
      for (const failing of [false, true]) {
        const world = await listed();
        world.routes.set(MANIFEST_URL, () => {
          world.db.raw.exec(`UPDATE addons SET status = '${status}'`);
          return failing
            ? new Response('down', { status: 503 })
            : Response.json(bookManifest({ version: '9.9.9' }));
        });
        await runRefresh(world.deps);
        expect(row(world)).toMatchObject({ status, version: '1.0.0' });
      }
    }
  });

  it('keeps offline to visible recovery clearing failing_since', async () => {
    const world = await listed();
    world.db.raw.exec(
      "UPDATE addons SET status = 'offline', failing_since = '2026-11-01T00:00:00.000Z'",
    );
    await runRefresh(world.deps);
    expect(row(world)).toMatchObject({ status: 'visible', failing_since: null });
  });

  it('counts an unexpected exception as a failed check so the row cannot stall the batch', async () => {
    const world = createWorld();
    const insert = world.db.raw.prepare(
      `INSERT INTO addons (id, name, version, author, license, category, languages, install_url,
         resources, catalog_names, manage_key_hash, published_at, updated_at, last_checked_at)
       VALUES (?, ?, '1', 'x', 'x', 'wikis', '["es"]', ?, '["stream"]', '[]', 'h', ?, ?, ?)`,
    );
    for (let i = 0; i < 11; i += 1) {
      const url = `https://p${i}.example.com/manifest.json`;
      const checked = new Date(Date.parse('2026-11-01T00:00:00Z') + i * 1000).toISOString();
      insert.run(`p${i}`, `Poison ${i}`, url, checked, checked, checked);
      if (i < 10) {
        world.routes.set(
          url,
          () =>
            ({
              get status(): number {
                throw new Error('poison');
              },
            }) as unknown as Response,
        );
      } else {
        world.serve(
          url,
          bookManifest({
            id: 'p10',
            name: 'Healthy',
            version: '2.0.0',
            catalogs: [],
            resources: ['stream'],
          }),
        );
      }
    }
    await runRefresh(world.deps);
    const now = new Date(world.clock.now).toISOString();
    const poisoned = world.db.raw
      .prepare("SELECT last_checked_at, failing_since FROM addons WHERE id = 'p0'")
      .get();
    expect(poisoned).toEqual({ last_checked_at: now, failing_since: now });
    world.clock.now += DAY + 1000;
    await runRefresh(world.deps);
    expect(row(world, 'p10').version).toBe('2.0.0');
  });
});

describe('manifest text is cleaned and capped', () => {
  const dirty = bookManifest({
    nexo: { license: `\u202eMIT\u200b ${'L'.repeat(2000)}` },
    catalogs: [{ type: 'book', id: 'popular', name: `\u202eCat\u200bs ${'c'.repeat(200)}` }],
    resources: ['catalog', { name: 'meta', types: ['book'] }, { name: `\u200b${'r'.repeat(60)}` }],
  });
  const expectClean = (r: Record<string, unknown>) => {
    expect(r.license).toBe(`MIT ${'L'.repeat(76)}`);
    expect(r.catalog_names).toBe(JSON.stringify([`Cats ${'c'.repeat(75)}`]));
    expect(r.resources).toBe(JSON.stringify(['catalog', 'meta', 'r'.repeat(60)]));
  };

  it('at publish', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, dirty);
    expect((await world.publish()).status).toBe(201);
    expectClean(row(world));
  });

  it('at refresh, and an empty cleaned license counts as missing', async () => {
    const world = await listed();
    world.serve(MANIFEST_URL, dirty);
    await runRefresh(world.deps);
    expectClean(row(world));

    const other = await listed();
    other.serve(MANIFEST_URL, bookManifest({ nexo: { license: '\u200b\u202e ' } }));
    await runRefresh(other.deps);
    expect(row(other)).toMatchObject({ license: 'MIT', license_locked: 0 });
  });

  it('treats an empty cleaned license as missing at publish', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, bookManifest({ nexo: { license: '\u200b' } }));
    const response = await world.publish({ details: details({ license: '' }) });
    expect(await response.json()).toMatchObject({ error: { fields: ['license'] } });
  });
});
