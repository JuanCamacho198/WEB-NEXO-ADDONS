import type {
  AddonDetails,
  AddonListResponse,
  AddonResponse,
  CheckResponse,
  CommunityAddon,
  ConfigResponse,
  PublishRequest,
  PublishResponse,
  ReportRequest,
} from '@/community/contract';
import { isErrorCode, type ApiFailure } from '@/community/errors';

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiFailure };

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const TIMEOUT_MS = 20000;

function failure(code: ApiFailure['code'], status: number, extra: Partial<ApiFailure> = {}) {
  return { ok: false, error: { code, status, ...extra } } as const;
}

async function readError(response: Response): Promise<ApiResult<never>> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return failure('INTERNAL', response.status);
  }
  const error = (body as { error?: Record<string, unknown> } | null)?.error;
  if (!error || !isErrorCode(error.code)) return failure('INTERNAL', response.status);
  const extra: Partial<ApiFailure> = {};
  if (typeof error.detail === 'string') extra.detail = error.detail;
  if (Array.isArray(error.fields)) {
    extra.fields = error.fields.filter((f): f is string => typeof f === 'string');
  }
  return failure(error.code, response.status, extra);
}

export function createApi(fetchFn: FetchLike = (input, init) => fetch(input, init), base = '') {
  async function request<T>(
    path: string,
    init: RequestInit & { json?: unknown; key?: string; noBody?: boolean } = {},
  ): Promise<ApiResult<T>> {
    const headers = new Headers(init.headers);
    headers.set('accept', 'application/json');
    if (init.json !== undefined) headers.set('content-type', 'application/json');
    if (init.key !== undefined) headers.set('authorization', `Bearer ${init.key}`);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetchFn(`${base}${path}`, {
        method: init.method ?? 'GET',
        headers,
        body: init.json === undefined ? undefined : JSON.stringify(init.json),
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store',
      });
      if (!response.ok) return await readError(response);
      if (init.noBody || response.status === 204) return { ok: true, data: undefined as T };
      try {
        return { ok: true, data: (await response.json()) as T };
      } catch {
        return failure('INTERNAL', response.status);
      }
    } catch {
      return failure('NETWORK', 0);
    } finally {
      clearTimeout(timer);
    }
  }

  const addonPath = (id: string) => `/api/addons/${encodeURIComponent(id)}`;

  return {
    config: () => request<ConfigResponse>('/api/config'),
    check: (url: string) => request<CheckResponse>('/api/check', { method: 'POST', json: { url } }),
    publish: (body: PublishRequest) =>
      request<PublishResponse>('/api/addons', { method: 'POST', json: body }),
    list: async (): Promise<ApiResult<CommunityAddon[]>> => {
      const result = await request<AddonListResponse>('/api/addons');
      if (!result.ok) return result;
      return Array.isArray(result.data?.addons)
        ? { ok: true, data: result.data.addons }
        : failure('INTERNAL', 200);
    },
    get: async (id: string): Promise<ApiResult<CommunityAddon>> => {
      const result = await request<AddonResponse>(addonPath(id));
      if (!result.ok) return result;
      return result.data?.addon ? { ok: true, data: result.data.addon } : failure('INTERNAL', 200);
    },
    update: (id: string, key: string, details: AddonDetails) =>
      request<AddonResponse>(addonPath(id), { method: 'PATCH', json: { details }, key }),
    remove: (id: string, key: string) =>
      request<undefined>(addonPath(id), { method: 'DELETE', key, noBody: true }),
    report: (id: string, body: ReportRequest) =>
      request<undefined>(`${addonPath(id)}/reports`, { method: 'POST', json: body, noBody: true }),
  };
}

export type Api = ReturnType<typeof createApi>;
