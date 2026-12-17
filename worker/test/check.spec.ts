import { describe, expect, it } from 'vitest';
import { MANIFEST_URL, bookManifest, createWorld, catalogBody, type World } from './helpers';

const check = (world: World, url: unknown = MANIFEST_URL) =>
  world.call('/api/check', { method: 'POST', json: { url } });

async function expectError(response: Response, code: string) {
  const body = (await response.json()) as { error: { code: string } };
  expect(body.error.code).toBe(code);
}

describe('POST /api/check', () => {
  it('passes a working addon and returns proof from its catalog', async () => {
    const world = createWorld();
    const response = await check(world, `${MANIFEST_URL}#frag`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toMatchObject({
      installUrl: MANIFEST_URL,
      probed: true,
      sampleTitles: ['Dracula'],
    });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it.each([
    ['not a url', 'URL_INVALID'],
    ['http://addon.example.com/m.json', 'URL_INVALID'],
    ['https://user:pw@addon.example.com/m.json', 'URL_INVALID'],
    ['https://addon.example.com:8443/m.json', 'URL_INVALID'],
    ['https://127.0.0.1/m.json', 'URL_BLOCKED'],
    ['https://192.168.1.10/m.json', 'URL_BLOCKED'],
    ['https://[::1]/m.json', 'URL_BLOCKED'],
    ['https://localhost/m.json', 'URL_BLOCKED'],
    ['https://intranet/m.json', 'URL_BLOCKED'],
    ['https://addons.test/manifest.json', 'URL_BLOCKED'],
  ])('rejects %s with %s before any request', async (url, code) => {
    const world = createWorld();
    await expectError(await check(world, url), code);
    expect(world.calls).toEqual([]);
  });

  it('follows at most 3 redirects and re-checks each hop', async () => {
    const world = createWorld();
    world.redirect(MANIFEST_URL, 'https://a.example.com/m.json');
    world.redirect('https://a.example.com/m.json', 'https://b.example.com/m.json');
    world.redirect('https://b.example.com/m.json', 'https://c.example.com/m.json');
    world.serve('https://c.example.com/m.json', bookManifest());
    world.serve('https://c.example.com/catalog/book/popular.json', catalogBody);
    expect((await check(world)).status).toBe(200);

    world.redirect('https://c.example.com/m.json', 'https://d.example.com/m.json');
    await expectError(await check(world), 'MANIFEST_UNREACHABLE');
  });

  it('blocks a redirect to a private host', async () => {
    const world = createWorld();
    world.redirect(MANIFEST_URL, 'https://10.0.0.5/manifest.json');
    await expectError(await check(world), 'URL_BLOCKED');
    expect(world.calls).toEqual([MANIFEST_URL]);
    world.redirect(MANIFEST_URL, 'http://addon.example.com/manifest.json');
    await expectError(await check(world), 'URL_INVALID');
  });

  it('maps manifest failures to their codes', async () => {
    const world = createWorld();
    world.routes.set(MANIFEST_URL, () => new Response('nope', { status: 404 }));
    await expectError(await check(world), 'MANIFEST_UNREACHABLE');
    world.routes.set(MANIFEST_URL, () => {
      throw new TypeError('network down');
    });
    await expectError(await check(world), 'MANIFEST_UNREACHABLE');
    world.routes.set(
      MANIFEST_URL,
      () => new Response('<html></html>', { headers: { 'content-type': 'text/html' } }),
    );
    await expectError(await check(world), 'MANIFEST_NOT_JSON');
    world.routes.set(
      MANIFEST_URL,
      () =>
        new Response('x'.repeat(70 * 1024), { headers: { 'content-type': 'application/json' } }),
    );
    await expectError(await check(world), 'MANIFEST_TOO_LARGE');
    world.serve(MANIFEST_URL, { id: 'x' });
    await expectError(await check(world), 'MANIFEST_INVALID');
    world.serve(MANIFEST_URL, bookManifest({ types: ['audiobook'] }));
    await expectError(await check(world), 'TYPE_UNSUPPORTED');
  });

  it('only accepts addons that can serve books', async () => {
    const world = createWorld();
    const stream = (extra: Record<string, unknown>) =>
      bookManifest({ catalogs: [], resources: ['stream'], ...extra });
    for (const rejected of [
      stream({ types: ['movie', 'series'], idPrefixes: ['tt'] }),
      stream({ resources: [{ name: 'stream', types: ['movie'] }] }),
      bookManifest({
        types: ['book', 'movie'],
        catalogs: [{ type: 'movie', id: 'm', name: 'M' }],
        resources: ['catalog', 'meta'],
      }),
    ]) {
      world.serve(MANIFEST_URL, rejected);
      await expectError(await check(world), 'TYPE_UNSUPPORTED');
    }
    for (const accepted of [
      stream({}),
      stream({ types: ['movie', 'book'] }),
      stream({ types: ['book'], resources: [{ name: 'stream', types: ['book'] }] }),
    ]) {
      world.serve(MANIFEST_URL, accepted);
      expect((await check(world)).status).toBe(200);
    }
  });

  it('keeps accepting v2 legacy manifests', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, {
      id: 'org.nexo.legacy',
      name: 'Legacy Books',
      version: '1.1.0',
      catalogs: [{ type: 'book-catalog', id: 'popular', name: 'Popular' }],
      resources: ['search', 'book-details', 'resolve'],
      searchUrl: 'https://api.example.org/books?q={query}&page={page}',
      detailsUrl: 'https://api.example.org/books/{bookId}',
      resolveUrl: 'https://api.example.org/books/{bookId}/formats',
    });
    world.serve('https://api.example.org/books?q=&page=', {
      results: [{ id: 'b1', title: 'Dracula' }],
    });
    expect((await check(world)).status).toBe(200);
  });

  it('rejects an adult hint and bad ids', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, bookManifest({ behaviorHints: { adult: true } }));
    await expectError(await check(world), 'ADULT_NOT_ALLOWED');
    for (const id of ['a/b', 'a\u0007b', 'x'.repeat(129), ' padded ']) {
      world.serve(MANIFEST_URL, bookManifest({ id }));
      await expectError(await check(world), 'MANIFEST_INVALID');
    }
  });

  it('protects seed ids and names, however they are written', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, bookManifest({ id: 'Gutendex' }));
    await expectError(await check(world), 'ID_TAKEN');
    world.serve(MANIFEST_URL, bookManifest({ id: 'librivox' }));
    await expectError(await check(world), 'ID_TAKEN');
    for (const name of ['standard-EBOOKS', 'Ｓｔａｎｄａｒｄ  Ebooks', 'Standard\u202eEbooks']) {
      world.serve(MANIFEST_URL, bookManifest({ name }));
      await expectError(await check(world), 'NAME_RESERVED');
    }
  });

  it('probes: failing, empty and unusual catalogs', async () => {
    const world = createWorld();
    const catalogUrl = 'https://addon.example.com/catalog/book/popular.json';
    world.routes.set(catalogUrl, () => new Response('no', { status: 500 }));
    await expectError(await check(world), 'PROBE_FAILED');
    world.routes.set(catalogUrl, () => new Response('<html>', { status: 200 }));
    await expectError(await check(world), 'PROBE_FAILED');
    world.redirect(catalogUrl, 'https://127.0.0.1/catalog.json');
    await expectError(await check(world), 'PROBE_FAILED');
    world.serve(catalogUrl, { metas: [] });
    await expectError(await check(world), 'PROBE_EMPTY');
    world.serve(catalogUrl, { metas: [{ nope: true }] });
    await expectError(await check(world), 'PROBE_EMPTY');
  });

  it('asks for a catalog without required extras, else searches for "a"', async () => {
    const world = createWorld();
    world.serve(
      MANIFEST_URL,
      bookManifest({
        catalogs: [
          { type: 'book', id: 'search', name: 'S', extra: [{ name: 'search', isRequired: true }] },
          { type: 'book', id: 'plain', name: 'P' },
        ],
      }),
    );
    world.serve('https://addon.example.com/catalog/book/plain.json', catalogBody);
    expect((await check(world)).status).toBe(200);
    expect(world.calls.at(-1)).toBe('https://addon.example.com/catalog/book/plain.json');

    world.serve(
      MANIFEST_URL,
      bookManifest({
        catalogs: [
          { type: 'book', id: 'search', name: 'S', extra: [{ name: 'search', isRequired: true }] },
        ],
      }),
    );
    world.serve('https://addon.example.com/catalog/book/search/search=a.json', catalogBody);
    expect((await check(world)).status).toBe(200);
  });

  it('skips the probe for stream-only and configuration-required addons', async () => {
    const world = createWorld();
    world.serve(MANIFEST_URL, bookManifest({ catalogs: [], resources: ['stream'] }));
    expect(await (await check(world)).json()).toMatchObject({ probed: false, sampleTitles: [] });
    world.serve(
      MANIFEST_URL,
      bookManifest({ behaviorHints: { configurable: true, configurationRequired: true } }),
    );
    expect(await (await check(world)).json()).toMatchObject({ probed: false });
    expect(world.calls.filter((url) => url.includes('/catalog/'))).toEqual([]);
  });

  it('uses nexo templates for the probe', async () => {
    const world = createWorld();
    world.serve(
      MANIFEST_URL,
      bookManifest({ nexo: { templates: { catalog: 'https://api.example.org/q?s={search}' } } }),
    );
    world.serve('https://api.example.org/q?s=', catalogBody);
    expect((await check(world)).status).toBe(200);
  });

  it('answers URL_TAKEN, ID_TAKEN and REMOVED from stored rows', async () => {
    const world = createWorld();
    expect((await world.publish()).status).toBe(201);
    await expectError(await check(world), 'URL_TAKEN');
    world.serve('https://other.example.com/m.json', bookManifest());
    await expectError(await check(world, 'https://other.example.com/m.json'), 'ID_TAKEN');
    world.serve(MANIFEST_URL, bookManifest({ id: 'com.example.other' }));
    await expectError(await check(world), 'URL_TAKEN');
    world.db.raw.exec("UPDATE addons SET status = 'removed'");
    await expectError(await check(world), 'REMOVED');
    world.serve(MANIFEST_URL, bookManifest());
    await expectError(await check(world), 'REMOVED');
  });

  it('rejects a missing url field', async () => {
    const world = createWorld();
    await expectError(await world.call('/api/check', { method: 'POST', json: {} }), 'URL_INVALID');
  });
});
