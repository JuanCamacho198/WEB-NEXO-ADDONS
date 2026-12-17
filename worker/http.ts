import { Fail } from './errors';
import type { Env } from './env';

const BASE_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff',
} as const;

export const MAX_BODY_BYTES = 16 * 1024;

export function json(body: unknown, status = 200, cacheable = false): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...BASE_HEADERS, 'cache-control': cacheable ? 'public, max-age=60' : 'no-store' },
  });
}

export function noContent(): Response {
  return new Response(null, {
    status: 204,
    headers: { 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' },
  });
}

export function failureResponse(err: Fail): Response {
  const body: { code: string; detail?: string; fields?: string[] } = { code: err.code };
  if (err.detail) body.detail = err.detail;
  if (err.fields) body.fields = err.fields;
  const response = json({ error: body }, err.status);
  if (err.code === 'RATE_LIMITED') response.headers.set('retry-after', '60');
  return response;
}

export function originAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get('origin');
  if (origin === null) return true;
  if (origin === new URL(request.url).origin) return true;
  const extra = (env.EXTRA_ALLOWED_ORIGINS ?? '').split(',').map((entry) => entry.trim());
  return extra.includes(origin);
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) throw new Fail('FIELDS_INVALID', 'body too large', [], 413);
  if (!(request.headers.get('content-type') ?? '').toLowerCase().includes('json')) {
    throw new Fail('FIELDS_INVALID', 'body must be JSON', []);
  }
  const text = await readCapped(request);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Fail('FIELDS_INVALID', 'body is not valid JSON', []);
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Fail('FIELDS_INVALID', 'body must be an object', []);
  }
  return parsed as Record<string, unknown>;
}

async function readCapped(request: Request): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Fail('FIELDS_INVALID', 'body too large', [], 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Fail('FIELDS_INVALID', 'body is not valid UTF-8', []);
  }
}

export function bearerToken(request: Request): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '');
  return match ? match[1] : null;
}

export function clientIp(request: Request): string {
  return request.headers.get('cf-connecting-ip') ?? 'unknown';
}

function ipv6Groups(address: string): number[] | null {
  let text = address.split('%')[0].toLowerCase();
  const v4 = /(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(text);
  if (v4) {
    const [a, b, c, d] = v4.slice(1).map(Number);
    if ([a, b, c, d].some((n) => n > 255)) return null;
    text =
      text.slice(0, v4.index) + ((a << 8) | b).toString(16) + ':' + ((c << 8) | d).toString(16);
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const parse = (part: string) => (part === '' ? [] : part.split(':'));
  const head = parse(halves[0]);
  const tail = halves.length === 2 ? parse(halves[1]) : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const all = [...head, ...Array(halves.length === 2 ? missing : 0).fill('0'), ...tail];
  const groups = all.map((group) => (/^[0-9a-f]{1,4}$/.test(group) ? parseInt(group, 16) : NaN));
  return groups.length === 8 && groups.every((n) => !Number.isNaN(n)) ? groups : null;
}

/** IPv4 stays as is; IPv6 collapses to its /64, since one person controls the whole prefix. */
export function networkOf(ip: string): string {
  if (!ip.includes(':')) return ip;
  const groups = ipv6Groups(ip);
  if (!groups) return ip;
  const mapped = groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff;
  if (mapped) {
    return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.');
  }
  return `${groups
    .slice(0, 4)
    .map((g) => g.toString(16))
    .join(':')}::/64`;
}

export const clientNetwork = (request: Request): string => networkOf(clientIp(request));
