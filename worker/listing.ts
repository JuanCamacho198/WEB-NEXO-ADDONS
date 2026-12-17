import { resolveConfigureUrl, type AddonManifestV3 } from '@nexo/addon-protocol';
import { COMMUNITY_LIMITS } from '../src/community/contract';
import { cleanText } from './text';

const CATALOG_NAME_CHARS = 80;
const RESOURCE_NAME_CHARS = 64;

const clip = (value: string, max: number): string =>
  Array.from(value).slice(0, max).join('').trim();

function cleanList(values: string[], max: number): string[] {
  return values.map((value) => clip(cleanText(value), max)).filter((value) => value.length > 0);
}

/** Manifest-derived columns, cleaned and capped. Shared by publish and the cron. */
export function listingFields(manifest: AddonManifestV3, installUrl: string) {
  const license = clip(cleanText(manifest.nexo?.license ?? ''), COMMUNITY_LIMITS.licenseChars);
  return {
    license: license || null,
    resources: JSON.stringify(
      cleanList(
        manifest.resources.map((r) => r.name),
        RESOURCE_NAME_CHARS,
      ),
    ),
    catalogNames: JSON.stringify(
      cleanList(
        manifest.catalogs.map((c) => c.name),
        CATALOG_NAME_CHARS,
      ),
    ),
    configurationRequired: manifest.behaviorHints?.configurationRequired ? 1 : 0,
    configureUrl:
      manifest.behaviorHints?.configurable === true
        ? resolveConfigureUrl(installUrl, manifest.nexo?.configure)
        : null,
  };
}
