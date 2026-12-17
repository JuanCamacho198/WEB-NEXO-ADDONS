import type { CheckResponse } from '../src/community/contract';
import type { Deps } from './env';
import { Fail } from './errors';
import { assertManifestRules, readManifest, type ReadManifest } from './manifestCheck';
import { probeCatalog, type ProbeResult } from './probe';
import { findConflicts } from './repo';
import { isSeedName } from './text';

export interface CheckedAddon extends ReadManifest, ProbeResult {}

/** Every manifest-level check, in the documented order. Stores nothing. */
export async function runChecks(
  deps: Deps,
  db: D1Database,
  rawUrl: string,
  selfHost: string,
): Promise<CheckedAddon> {
  const read = await readManifest(deps, rawUrl, selfHost);
  assertManifestRules(read.manifest);
  const { byId, byUrl } = await findConflicts(db, read.manifest.id, read.installUrl);
  if (byId) throw new Fail(byId.status === 'removed' ? 'REMOVED' : 'ID_TAKEN');
  if (isSeedName(read.manifest.name)) throw new Fail('NAME_RESERVED');
  if (byUrl) throw new Fail(byUrl.status === 'removed' ? 'REMOVED' : 'URL_TAKEN');
  const probe = await probeCatalog(deps, read.installUrl, read.manifest, selfHost);
  return { ...read, ...probe };
}

export const toCheckResponse = (checked: CheckedAddon): CheckResponse => ({
  installUrl: checked.installUrl,
  manifest: checked.manifest,
  probed: checked.probed,
  sampleTitles: checked.sampleTitles,
});
