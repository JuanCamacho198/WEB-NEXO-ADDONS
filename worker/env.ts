export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  CHECK_LIMITER?: RateLimit;
  WRITE_LIMITER?: RateLimit;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  EXTRA_ALLOWED_ORIGINS?: string;
}

export interface Deps {
  env: Env;
  fetch: typeof fetch;
  now: () => number;
}

export const isoAt = (ms: number): string => new Date(ms).toISOString();

export function submissionsConfig(env: Env) {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim() ?? '';
  const secret = env.TURNSTILE_SECRET_KEY?.trim() ?? '';
  const db = env.DB;
  if (!siteKey || !secret || !db) return null;
  return { siteKey, secret, db };
}
