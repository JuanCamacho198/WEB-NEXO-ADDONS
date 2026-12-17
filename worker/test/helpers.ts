import { isoAt, type Deps, type Env } from '../env';
import { handleApi } from '../router';
import { createTestDb, type TestDb } from './d1';

export const ORIGIN = 'https://addons.test';
export const MANIFEST_URL = 'https://addon.example.com/manifest.json';
export const START = Date.parse('2026-12-01T00:00:00.000Z');
export const DAY = 24 * 60 * 60 * 1000;

export const bookManifest = (overrides: Record<string, unknown> = {}) => ({
  id: 'com.example.books',
  version: '1.0.0',
  name: 'Example Books',
  types: ['book'],
  catalogs: [{ type: 'book', id: 'popular', name: 'Popular' }],
  resources: ['catalog', { name: 'meta', types: ['book'] }],
  ...overrides,
});

export const catalogBody = { metas: [{ id: 'b1', type: 'book', name: 'Dracula' }] };

export const details = (overrides: Record<string, unknown> = {}) => ({
  author: 'Ana',
  license: 'MIT',
  description: { es: 'Libros de ejemplo', en: 'Example books' },
  category: 'independientes',
  languages: ['es'],
  ...overrides,
});

type Handler = (request: Request) => Response | Promise<Response>;

export interface World {
  db: TestDb;
  env: Env;
  deps: Deps;
  clock: { now: number };
  routes: Map<string, Handler>;
  calls: string[];
  serve(url: string, body: unknown, init?: ResponseInit): void;
  redirect(from: string, to: string): void;
  call(path: string, init?: RequestInit & { ip?: string; json?: unknown }): Promise<Response>;
  publish(overrides?: Record<string, unknown>, ip?: string): Promise<Response>;
  errorCode(response: Response): Promise<string>;
}

const jsonInit = { headers: { 'content-type': 'application/json' } };

export function createWorld(envOverrides: Partial<Env> = {}): World {
  const db = createTestDb();
  const clock = { now: START };
  const routes = new Map<string, Handler>();
  const calls: string[] = [];
  const env = {
    ASSETS: { fetch: async () => new Response('asset') },
    DB: db.d1,
    TURNSTILE_SITE_KEY: 'site-key',
    TURNSTILE_SECRET_KEY: 'secret-key',
    ...envOverrides,
  } as unknown as Env;

  const fakeFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push(url);
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      const form = new URLSearchParams(String(init?.body));
      return Response.json({ success: form.get('response') !== 'bad-token' });
    }
    const handler = routes.get(url);
    if (!handler) throw new TypeError(`no route for ${url}`);
    return handler(new Request(url, init));
  };
  const deps: Deps = { env, fetch: fakeFetch as typeof fetch, now: () => clock.now };

  const world: World = {
    db,
    env,
    deps,
    clock,
    routes,
    calls,
    serve(url, body, init = jsonInit) {
      routes.set(url, () => new Response(JSON.stringify(body), init));
    },
    redirect(from, to) {
      routes.set(from, () => new Response(null, { status: 302, headers: { location: to } }));
    },
    call(path, init = {}) {
      const { ip = '203.0.113.7', json, ...rest } = init;
      const headers = new Headers(rest.headers);
      headers.set('cf-connecting-ip', ip);
      if (json !== undefined) {
        headers.set('content-type', 'application/json');
        rest.body = JSON.stringify(json);
      }
      return handleApi(deps, new Request(ORIGIN + path, { ...rest, headers }));
    },
    publish(overrides = {}, ip) {
      return world.call('/api/addons', {
        method: 'POST',
        ip,
        json: {
          url: MANIFEST_URL,
          details: details(),
          turnstileToken: 'ok-token',
          acceptedResponsibility: true,
          ...overrides,
        },
      });
    },
    async errorCode(response) {
      return ((await response.json()) as { error: { code: string } }).error.code;
    },
  };
  world.serve(MANIFEST_URL, bookManifest());
  world.serve('https://addon.example.com/catalog/book/popular.json', catalogBody);
  return world;
}

export const iso = isoAt;
