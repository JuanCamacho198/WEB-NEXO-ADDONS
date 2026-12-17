import type { AddonListResponse, ConfigResponse } from '../src/community/contract';
import { check, configured, publish, remove, report, update } from './handlers';
import { submissionsConfig, type Deps } from './env';
import { Fail } from './errors';
import { clientNetwork, failureResponse, json, originAllowed } from './http';
import { findById, listVisible, toCommunityAddon } from './repo';

async function limit(limiter: RateLimit | undefined, request: Request): Promise<void> {
  if (!limiter) return;
  const { success } = await limiter.limit({ key: clientNetwork(request) });
  if (!success) throw new Fail('RATE_LIMITED');
}

async function listAddons(deps: Deps): Promise<Response> {
  const db = deps.env.DB;
  const addons = db ? (await listVisible(db)).map(toCommunityAddon) : [];
  return json({ addons } satisfies AddonListResponse, 200, true);
}

async function getAddon(deps: Deps, id: string): Promise<Response> {
  const db = deps.env.DB;
  const row = db ? await findById(db, id) : null;
  if (!row || row.status !== 'visible') throw new Fail('NOT_FOUND');
  return json({ addon: toCommunityAddon(row) }, 200, true);
}

function decodeId(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    throw new Fail('NOT_FOUND');
  }
}

async function dispatch(deps: Deps, request: Request, path: string): Promise<Response> {
  const method = request.method;
  const isWrite = method !== 'GET' && method !== 'HEAD';
  if (path === '/api/config' && method === 'GET') {
    const config = submissionsConfig(deps.env);
    return json({
      submissionsEnabled: config !== null,
      turnstileSiteKey: config?.siteKey ?? null,
    } satisfies ConfigResponse);
  }

  const parts = path.split('/').slice(2);
  if (parts[0] !== 'check' && parts[0] !== 'addons') throw new Fail('NOT_FOUND');

  if (isWrite) {
    if (!originAllowed(request, deps.env)) throw new Fail('FIELDS_INVALID', 'origin', [], 403);
    configured(deps);
  }
  if (parts[0] === 'check' && parts.length === 1 && method === 'POST') {
    await limit(deps.env.CHECK_LIMITER, request);
    return check(deps, request);
  }
  if (parts[0] !== 'addons') throw new Fail('NOT_FOUND', undefined, undefined, 404);

  if (parts.length === 1) {
    if (method === 'GET') return listAddons(deps);
    if (method === 'POST') {
      await limit(deps.env.WRITE_LIMITER, request);
      return publish(deps, request);
    }
  } else if (parts.length === 2 && parts[1] !== '') {
    const id = decodeId(parts[1]);
    if (method === 'GET') return getAddon(deps, id);
    if (method === 'PATCH' || method === 'DELETE') {
      await limit(deps.env.WRITE_LIMITER, request);
      return method === 'PATCH' ? update(deps, request, id) : remove(deps, request, id);
    }
  } else if (parts.length === 3 && parts[2] === 'reports' && method === 'POST') {
    await limit(deps.env.WRITE_LIMITER, request);
    return report(deps, request, decodeId(parts[1]));
  }
  throw new Fail('NOT_FOUND', undefined, undefined, 404);
}

export async function handleApi(deps: Deps, request: Request): Promise<Response> {
  try {
    return await dispatch(deps, request, new URL(request.url).pathname);
  } catch (err) {
    if (err instanceof Fail) return failureResponse(err);
    console.error('unhandled', err instanceof Error ? err.name : 'unknown');
    return failureResponse(new Fail('INTERNAL'));
  }
}
