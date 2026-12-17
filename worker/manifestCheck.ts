import { declaresResource, loadManifest, type AddonManifestV3 } from '@nexo/addon-protocol';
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

/**
 * NEXO is a book catalogue: the addon must be able to serve books. The parser already drops
 * catalogs of other types, so an empty list here also covers "only movie catalogs".
 */
export function assertServesBooks(manifest: AddonManifestV3): void {
  const book = { type: 'book' };
  if (!manifest.types.includes('book')) {
    throw new Fail('TYPE_UNSUPPORTED', 'types must include "book"');
  }
  const browsable =
    declaresResource(manifest, 'catalog', book) &&
    (manifest.catalogs.length > 0 || manifest.nexo?.templates?.catalog !== undefined);
  if (!browsable && !declaresResource(manifest, 'stream', book)) {
    throw new Fail('TYPE_UNSUPPORTED', 'no book catalog and no book stream is declared');
  }
}

/** Rules that must keep holding after publication. */
export function assertContentRules(manifest: AddonManifestV3): void {
  if (manifest.behaviorHints?.adult === true) throw new Fail('ADULT_NOT_ALLOWED');
  assertServesBooks(manifest);
  if (isSeedName(manifest.name)) throw new Fail('NAME_RESERVED');
}

/** Rules that depend only on the manifest, not on stored rows. */
export function assertManifestRules(manifest: AddonManifestV3): void {
  if (manifest.behaviorHints?.adult === true) throw new Fail('ADULT_NOT_ALLOWED');
  assertServesBooks(manifest);
  assertValidId(manifest.id);
  if (isSeedId(manifest.id)) throw new Fail('ID_TAKEN', 'reserved by a verified addon');
}
