import type { CommunityErrorCode, SubmissionField } from '../src/community/contract';

const STATUS: Record<CommunityErrorCode, number> = {
  URL_INVALID: 400,
  URL_BLOCKED: 400,
  MANIFEST_UNREACHABLE: 502,
  MANIFEST_NOT_JSON: 422,
  MANIFEST_TOO_LARGE: 422,
  MANIFEST_INVALID: 422,
  TYPE_UNSUPPORTED: 422,
  ADULT_NOT_ALLOWED: 422,
  PROBE_FAILED: 422,
  PROBE_EMPTY: 422,
  ID_TAKEN: 409,
  NAME_RESERVED: 409,
  URL_TAKEN: 409,
  REMOVED: 409,
  FIELDS_INVALID: 400,
  CAPTCHA_FAILED: 403,
  RATE_LIMITED: 429,
  NOT_FOUND: 404,
  MANAGE_KEY_INVALID: 401,
  SUBMISSIONS_DISABLED: 503,
  INTERNAL: 500,
};

export class Fail extends Error {
  readonly status: number;

  constructor(
    readonly code: CommunityErrorCode,
    readonly detail?: string,
    readonly fields?: SubmissionField[],
    status?: number,
  ) {
    super(`${code}${detail ? `: ${detail}` : ''}`);
    this.name = 'Fail';
    this.status = status ?? STATUS[code];
  }
}
