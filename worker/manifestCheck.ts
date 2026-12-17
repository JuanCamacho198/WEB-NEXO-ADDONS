import { loadManifest, type AddonManifestV3 } from '@nexo/addon-protocol';
import { AddonFetchError, AddonFetchErrorCode, MAX_MANIFEST_BYTES } from '@nexo/manifest-validator';
import { COMMUNITY_LIMITS } from '../src/community/contract';
import type { Deps } from './env';
import { Fail } from './errors';
import { guardUrl, guardedGet } from './net';
import { assertValidId, cleanText, isSeedId, isSeedName, textLength } from './text';

export interface ReadManifest {
  installUrl: string;
  manifest: AddonManifestV3;
}

function mapParseError(err: unknown): Fail {
  if (!(err instanceof AddonFetchError)) return new Fail('MANIFEST_INVALID', 'unreadable manifest');
  const detail = err.message.replace(/^ADDON_FETCH_[A-Z_]+:\s*/, '').slice(0, 200);
  switch (err.code) {
    case AddonFetchErrorCode.TOO_LARGE:
      return new Fail('MANIFEST_TOO_LARGE', detail);
    case AddonFetchErrorCode.BAD_CONTENT_TYPE:
      return new Fail('MANIFEST_NOT_JSON', detail);
    case AddonFetchErrorCode.UNSUPPORTED_TYPE:
      return new Fail('TYPE_UNSUPPORTED', detail);
    case AddonFetchErrorCode.HTTPS_REQUIRED:
      return new Fail('URL_INVALID', detail);
    default:
      return new Fail('MANIFEST_INVALID', detail);
  }
}

/** Fetches and parses a manifest, with the text fields cleaned. Used by checks and the cron. */
export async function readManifest(
  deps: Deps,
  rawUrl: string,
  selfHost?: string,
): Promise<ReadManifest> {
  const url = guardUrl(rawUrl, selfHost);
  const body = await guardedGet(deps, url, { maxBytes: MAX_MANIFEST_BYTES, selfHost });
  let manifest: AddonManifestV3;
  try {
    manifest = loadManifest(body.bytes, body.contentType);
  } catch (err) {
    throw mapParseError(err);
  }
  const name = cleanText(manifest.name);
  const version = cleanText(manifest.version);
  if (name.length === 0 || textLength(name) > COMMUNITY_LIMITS.nameChars) {
    throw new Fail('MANIFEST_INVALID', 'name must be 1 to 80 characters');
  }
  if (version.length === 0 || textLength(version) > 64) {
    throw new Fail('MANIFEST_INVALID', 'version must be 1 to 64 characters');
  }
  return { installUrl: url.href, manifest: { ...manifest, name, version } };
}

/** Rules that must keep holding after publication. */
export function assertContentRules(manifest: AddonManifestV3): void {
  if (manifest.behaviorHints?.adult === true) throw new Fail('ADULT_NOT_ALLOWED');
  if (isSeedName(manifest.name)) throw new Fail('NAME_RESERVED');
}

/** Rules that depend only on the manifest, not on stored rows. */
export function assertManifestRules(manifest: AddonManifestV3): void {
  if (manifest.behaviorHints?.adult === true) throw new Fail('ADULT_NOT_ALLOWED');
  assertValidId(manifest.id);
  if (isSeedId(manifest.id)) throw new Fail('ID_TAKEN', 'reserved by a verified addon');
}
