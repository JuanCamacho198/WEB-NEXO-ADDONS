// HTTP contract between the site (src/) and the community Worker (worker/).
// Type-only plus a few shared limits: no I/O, safe to import from both sides.
import type { AddonManifestV3 } from '@nexo/addon-protocol';
import type { AddonCategory, AddonLang } from '@/data/addons';

export const COMMUNITY_LIMITS = {
  nameChars: 80,
  authorChars: 80,
  licenseChars: 80,
  descriptionChars: 300,
  reportNoteChars: 500,
} as const;

/**
 * Stable error codes. The site owns every user-facing message; the Worker only
 * sends the code plus an optional technical `detail` for the addon's author.
 */
export type CommunityErrorCode =
  // The manifest (step 1)
  | 'URL_INVALID' // not a URL, has credentials, or is not https
  | 'URL_BLOCKED' // localhost, private address, or this site's own host
  | 'MANIFEST_UNREACHABLE' // network failure, timeout, non-2xx, too many redirects
  | 'MANIFEST_NOT_JSON' // wrong content type, e.g. an HTML page
  | 'MANIFEST_TOO_LARGE'
  | 'MANIFEST_INVALID' // `detail` names the field
  | 'TYPE_UNSUPPORTED'
  | 'ADULT_NOT_ALLOWED'
  | 'PROBE_FAILED' // the manifest is fine but the addon's catalog did not answer
  | 'PROBE_EMPTY' // the catalog answered with no books
  | 'ID_TAKEN' // the id belongs to another listed addon
  | 'NAME_RESERVED' // same name as a verified addon
  | 'URL_TAKEN' // this manifest URL is already listed
  | 'REMOVED' // a maintainer removed this addon; it cannot come back by itself
  // The form (step 2)
  | 'FIELDS_INVALID' // `fields` lists the offending inputs
  | 'CAPTCHA_FAILED'
  | 'RATE_LIMITED'
  // General
  | 'NOT_FOUND'
  | 'MANAGE_KEY_INVALID'
  | 'SUBMISSIONS_DISABLED' // the Worker is not configured yet
  | 'INTERNAL';

export type SubmissionField = 'author' | 'license' | 'description' | 'category' | 'languages';

export interface ApiError {
  error: { code: CommunityErrorCode; detail?: string; fields?: SubmissionField[] };
}

/** Everything the author writes; the rest is read from the manifest. */
export interface AddonDetails {
  author: string;
  /** Required only when the manifest has no `nexo.license`, which always wins. */
  license?: string;
  /** At least one language is required; the site falls back to the other one. */
  description: { es?: string; en?: string };
  category: AddonCategory;
  /** 1 to 3 entries; `multi` stands alone. */
  languages: AddonLang[];
}

/** GET /api/config */
export interface ConfigResponse {
  submissionsEnabled: boolean;
  turnstileSiteKey: string | null;
}

/** POST /api/check, body `{ url }`. Validates and probes; stores nothing. */
export interface CheckRequest {
  url: string;
}
export interface CheckResponse {
  installUrl: string;
  manifest: AddonManifestV3;
  /** False when there was nothing to probe (stream-only, or needs configuring). */
  probed: boolean;
  /** Up to 3 titles the catalog returned, as proof for the author. */
  sampleTitles: string[];
}

/** POST /api/addons. Re-runs every check, then lists the addon at once. 201. */
export interface PublishRequest {
  url: string;
  details: AddonDetails;
  turnstileToken: string;
  acceptedResponsibility: true;
}
export interface PublishResponse {
  addon: CommunityAddon;
  /** Shown once. Lets the author edit or withdraw the addon; only its hash is stored. */
  manageKey: string;
}

/**
 * PATCH  /api/addons/:id, body `{ details }`, returns `{ addon }`.
 * DELETE /api/addons/:id, returns 204 and frees the id and the URL.
 * Both need `Authorization: Bearer <manageKey>`.
 */
export interface UpdateRequest {
  details: AddonDetails;
}

/** A listed addon. Every string came from a stranger: render it as text only. */
export interface CommunityAddon {
  id: string;
  name: string;
  version: string;
  author: string;
  license: string;
  description: { es?: string; en?: string };
  category: AddonCategory;
  languages: AddonLang[];
  installUrl: string;
  /** Resource names the manifest declares, e.g. `catalog`, `meta`, `stream`. */
  resources: string[];
  catalogNames: string[];
  configurationRequired: boolean;
  /** Set when the manifest is configurable. */
  configureUrl: string | null;
  /** ISO dates. */
  publishedAt: string;
  updatedAt: string;
  lastCheckedAt: string;
}

/** GET /api/addons lists visible addons, newest first. GET /api/addons/:id has one. */
export interface AddonListResponse {
  addons: CommunityAddon[];
}
export interface AddonResponse {
  addon: CommunityAddon;
}

export type ReportReason = 'illegal' | 'impersonation' | 'malicious' | 'broken' | 'other';

/** POST /api/addons/:id/reports. 202 whether or not this visitor already reported it. */
export interface ReportRequest {
  reason: ReportReason;
  note?: string;
  turnstileToken: string;
}
