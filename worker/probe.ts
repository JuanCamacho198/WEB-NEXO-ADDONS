import {
  buildRequestUrl,
  parseCatalogPayload,
  type AddonCatalogEntryV3,
  type AddonManifestV3,
} from '@nexo/addon-protocol';
import type { Deps } from './env';
import { Fail } from './errors';
import { guardUrl, guardedGet } from './net';
import { cleanText } from './text';

const PROBE_MAX_BYTES = 512 * 1024;

function pickCatalog(manifest: AddonManifestV3): AddonCatalogEntryV3 {
  const needsNothing = (entry: AddonCatalogEntryV3) =>
    !(entry.extra ?? []).some((extra) => extra.isRequired === true);
  return manifest.catalogs.find(needsNothing) ?? manifest.catalogs[0];
}

export interface ProbeResult {
  probed: boolean;
  sampleTitles: string[];
}

export async function probeCatalog(
  deps: Deps,
  installUrl: string,
  manifest: AddonManifestV3,
  selfHost?: string,
): Promise<ProbeResult> {
  if (manifest.catalogs.length === 0 || manifest.behaviorHints?.configurationRequired) {
    return { probed: false, sampleTitles: [] };
  }
  const catalog = pickCatalog(manifest);
  const requiresSearch = (catalog.extra ?? []).some(
    (extra) => extra.isRequired === true && extra.name === 'search',
  );
  let body: unknown;
  try {
    const target = buildRequestUrl(
      { installUrl, manifest },
      {
        resource: 'catalog',
        type: catalog.type,
        id: catalog.id,
        extra: requiresSearch ? { search: 'a' } : undefined,
      },
    );
    const fetched = await guardedGet(deps, guardUrl(target, selfHost), {
      maxBytes: PROBE_MAX_BYTES,
      selfHost,
    });
    body = JSON.parse(new TextDecoder().decode(fetched.bytes));
  } catch (err) {
    const detail = err instanceof Fail ? (err.detail ?? err.code) : 'invalid catalog request';
    throw new Fail('PROBE_FAILED', detail);
  }
  const { metas } = parseCatalogPayload(body, manifest.nexo?.shape ?? 'raw');
  if (metas.length === 0) throw new Fail('PROBE_EMPTY');
  return { probed: true, sampleTitles: metas.slice(0, 3).map((meta) => cleanText(meta.name)) };
}
