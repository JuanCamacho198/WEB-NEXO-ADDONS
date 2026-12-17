import { isHostLiteralAllowed } from '@nexo/addon-protocol';
import { AddonFetchError, AddonFetchErrorCode } from '@nexo/manifest-validator';
import { readBodyBounded, type ManifestFetchResponse } from '@nexo/manifest-validator/cli';
import type { Deps } from './env';
import { Fail } from './errors';

export const USER_AGENT = 'NEXO-Addons-Checker';
const MAX_URL_CHARS = 2048;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 8000;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

/** Validates and normalizes a URL. The result is the uniqueness key. */
export function guardUrl(raw: string, selfHost?: string): URL {
  if (raw.length > MAX_URL_CHARS) throw new Fail('URL_INVALID', 'URL is too long');
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Fail('URL_INVALID', 'not a valid URL');
  }
  if (url.protocol !== 'https:') throw new Fail('URL_INVALID', 'only https URLs are allowed');
  if (url.username !== '' || url.password !== '') {
    throw new Fail('URL_INVALID', 'URL must not contain credentials');
  }
  if (url.port !== '') throw new Fail('URL_INVALID', 'only port 443 is allowed');
  const host = url.hostname.toLowerCase();
  const literal = isHostLiteralAllowed(host, false);
  if (literal === false) throw new Fail('URL_BLOCKED', 'private or local address');
  if (literal === null && !host.includes('.')) {
    throw new Fail('URL_BLOCKED', 'host must be a public domain');
  }
  if (selfHost && host === selfHost.toLowerCase()) {
    throw new Fail('URL_BLOCKED', 'this site cannot be an addon host');
  }
  url.hash = '';
  return url;
}

export interface FetchedBody {
  status: number;
  contentType: string | null;
  bytes: Uint8Array;
}

/** GET with manual redirects, re-checking the guard on every hop. */
export async function guardedGet(
  deps: Deps,
  start: URL,
  options: { maxBytes: number; selfHost?: string; accept?: string },
): Promise<FetchedBody> {
  let url = start;
  for (let hop = 0; ; hop += 1) {
    let response: Response;
    try {
      response = await deps.fetch(url.href, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'user-agent': USER_AGENT, accept: options.accept ?? 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      throw new Fail('MANIFEST_UNREACHABLE', 'the request failed or timed out');
    }
    if (REDIRECT_STATUSES.has(response.status)) {
      await response.body?.cancel().catch(() => undefined);
      const location = response.headers.get('location');
      if (!location || hop >= MAX_REDIRECTS) {
        throw new Fail('MANIFEST_UNREACHABLE', 'too many redirects');
      }
      let next: string;
      try {
        next = new URL(location, url).href;
      } catch {
        throw new Fail('MANIFEST_UNREACHABLE', 'invalid redirect');
      }
      url = guardUrl(next, options.selfHost);
      continue;
    }
    if (response.status < 200 || response.status > 299) {
      await response.body?.cancel().catch(() => undefined);
      throw new Fail('MANIFEST_UNREACHABLE', `HTTP ${response.status}`);
    }
    return {
      status: response.status,
      contentType: response.headers.get('content-type'),
      bytes: await readBounded(response, options.maxBytes),
    };
  }
}

async function readBounded(response: Response, maxBytes: number): Promise<Uint8Array> {
  try {
    return await readBodyBounded(response as unknown as ManifestFetchResponse, maxBytes);
  } catch (err) {
    if (err instanceof AddonFetchError && err.code === AddonFetchErrorCode.TOO_LARGE) {
      throw new Fail('MANIFEST_TOO_LARGE', `larger than ${maxBytes} bytes`);
    }
    throw new Fail('MANIFEST_UNREACHABLE', 'the response could not be read');
  }
}
