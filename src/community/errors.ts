import type { UiKey } from '@/i18n/ui.en';
import type { CommunityErrorCode } from '@/community/contract';

export type FailureCode = CommunityErrorCode | 'NETWORK';

export interface ApiFailure {
  code: FailureCode;
  status: number;
  detail?: string;
  fields?: string[];
}

// `satisfies` makes a code added to the contract a type error here until it is listed.
const KNOWN_CODES = {
  URL_INVALID: true,
  URL_BLOCKED: true,
  MANIFEST_UNREACHABLE: true,
  MANIFEST_NOT_JSON: true,
  MANIFEST_TOO_LARGE: true,
  MANIFEST_INVALID: true,
  TYPE_UNSUPPORTED: true,
  ADULT_NOT_ALLOWED: true,
  PROBE_FAILED: true,
  PROBE_EMPTY: true,
  ID_TAKEN: true,
  NAME_RESERVED: true,
  URL_TAKEN: true,
  REMOVED: true,
  FIELDS_INVALID: true,
  CAPTCHA_FAILED: true,
  RATE_LIMITED: true,
  NOT_FOUND: true,
  MANAGE_KEY_INVALID: true,
  SUBMISSIONS_DISABLED: true,
  INTERNAL: true,
} satisfies Record<CommunityErrorCode, true>;

export const ALL_CODES = Object.keys(KNOWN_CODES) as CommunityErrorCode[];

export function isErrorCode(value: unknown): value is CommunityErrorCode {
  return typeof value === 'string' && Object.hasOwn(KNOWN_CODES, value);
}

/** Dictionary key of the message for a code; a missing key fails type checking. */
export function errorKey(code: FailureCode): UiKey {
  const key: UiKey = `community.err.${code}`;
  return key;
}

/** Codes about the manifest or the addon behind it, as opposed to the form or the service. */
export function isManifestCode(code: FailureCode): boolean {
  return [
    'URL_INVALID',
    'URL_BLOCKED',
    'MANIFEST_UNREACHABLE',
    'MANIFEST_NOT_JSON',
    'MANIFEST_TOO_LARGE',
    'MANIFEST_INVALID',
    'TYPE_UNSUPPORTED',
    'ADULT_NOT_ALLOWED',
    'PROBE_FAILED',
    'PROBE_EMPTY',
    'ID_TAKEN',
    'NAME_RESERVED',
    'URL_TAKEN',
    'REMOVED',
  ].includes(code);
}
