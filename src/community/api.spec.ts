import { describe, expect, it, vi } from 'vitest';
import { createApi } from '@/community/api';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function stub(response: Response | Error) {
  return vi.fn(async (_input: string, _init?: RequestInit) => {
    if (response instanceof Error) throw response;
    return response;
  });
}

describe('createApi', () => {
  it('posts the URL as JSON to /api/check', async () => {
    const fetchFn = stub(json({ installUrl: 'x', sampleTitles: [] }));
    const result = await createApi(fetchFn).check('https://a.example/m.json');
    expect(result.ok).toBe(true);
    const [path, init] = fetchFn.mock.calls[0]!;
    expect(path).toBe('/api/check');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(JSON.stringify({ url: 'https://a.example/m.json' }));
    expect(new Headers(init?.headers).get('content-type')).toBe('application/json');
  });

  it('turns an error body into a typed failure', async () => {
    const body = { error: { code: 'MANIFEST_NOT_JSON', detail: 'text/html' } };
    const result = await createApi(stub(json(body, 422))).check('https://a.example');
    expect(result).toEqual({
      ok: false,
      error: { code: 'MANIFEST_NOT_JSON', status: 422, detail: 'text/html' },
    });
  });

  it('keeps the field list of FIELDS_INVALID', async () => {
    const body = { error: { code: 'FIELDS_INVALID', fields: ['author', 7] } };
    const result = await createApi(stub(json(body, 400))).config();
    expect(result.ok === false && result.error.fields).toEqual(['author']);
  });

  it('maps an unknown code or a non-JSON error to INTERNAL', async () => {
    const unknown = await createApi(stub(json({ error: { code: 'WAT' } }, 400))).config();
    expect(unknown.ok === false && unknown.error.code).toBe('INTERNAL');
    const html = await createApi(stub(new Response('<html>', { status: 502 }))).config();
    expect(html.ok === false && html.error.code).toBe('INTERNAL');
  });

  it('reports a network failure', async () => {
    const result = await createApi(stub(new TypeError('offline'))).list();
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK', status: 0 } });
  });

  it('rejects a list response of the wrong shape', async () => {
    const result = await createApi(stub(json({ addons: 'x' }))).list();
    expect(result.ok).toBe(false);
  });

  it('sends the manage key only in the Authorization header', async () => {
    const fetchFn = stub(new Response(null, { status: 204 }));
    const result = await createApi(fetchFn).remove('my id', 'secret-key');
    expect(result.ok).toBe(true);
    const [path, init] = fetchFn.mock.calls[0]!;
    expect(path).toBe('/api/addons/my%20id');
    expect(path).not.toContain('secret-key');
    expect(init?.method).toBe('DELETE');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer secret-key');
    expect(init?.credentials).toBe('omit');
  });

  it('accepts an empty 202 for a report', async () => {
    const fetchFn = stub(new Response(null, { status: 202 }));
    const result = await createApi(fetchFn).report('a', {
      reason: 'broken',
      turnstileToken: 't',
    });
    expect(result.ok).toBe(true);
    expect(fetchFn.mock.calls[0]![0]).toBe('/api/addons/a/reports');
  });
});
