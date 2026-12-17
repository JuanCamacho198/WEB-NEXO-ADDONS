import { isoAt, type Deps } from './env';
import { Fail } from './errors';
import { listingFields } from './listing';
import { assertContentRules, readManifest } from './manifestCheck';
import type { AddonRow } from './repo';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
export const BATCH_SIZE = 10;
export const RECHECK_AFTER_MS = DAY_MS;
export const OFFLINE_AFTER_MS = 7 * DAY_MS;
export const VISITOR_RETENTION_MS = 30 * DAY_MS;

type Plan =
  { kind: 'failed' } | { kind: 'hide' } | { kind: 'update'; values: unknown[]; changed: boolean };

const LIVE = `status IN ('visible', 'offline')`;

/** Reads and judges the manifest. Any exception here is a failed check, never a crash. */
async function evaluate(deps: Deps, row: AddonRow, nowIso: string): Promise<Plan> {
  try {
    const { manifest } = await readManifest(deps, row.install_url);
    if (manifest.id !== row.id) return { kind: 'hide' };
    try {
      assertContentRules(manifest);
    } catch (err) {
      if (err instanceof Fail) return { kind: 'hide' };
      throw err;
    }
    const listed = listingFields(manifest, row.install_url);
    const license = listed.license ?? row.license;
    const changed =
      row.name !== manifest.name ||
      row.version !== manifest.version ||
      row.resources !== listed.resources ||
      row.catalog_names !== listed.catalogNames ||
      row.configuration_required !== listed.configurationRequired ||
      row.configure_url !== listed.configureUrl ||
      row.license !== license;
    return {
      kind: 'update',
      changed,
      values: [
        manifest.name,
        manifest.version,
        listed.resources,
        listed.catalogNames,
        listed.configurationRequired,
        listed.configureUrl,
        license,
        listed.license ? 1 : row.license_locked,
        nowIso,
        changed ? nowIso : row.updated_at,
      ],
    };
  } catch {
    return { kind: 'failed' };
  }
}

// Every write is guarded on the CURRENT status: a maintainer or the report counter may have
// hidden or removed the addon while the manifest was being fetched.
async function refreshOne(deps: Deps, db: D1Database, row: AddonRow): Promise<void> {
  const nowMs = deps.now();
  const nowIso = isoAt(nowMs);
  const plan = await evaluate(deps, row, nowIso);
  if (plan.kind === 'failed') {
    const failingSince = row.failing_since ?? nowIso;
    const offlineDue = nowMs - Date.parse(failingSince) >= OFFLINE_AFTER_MS;
    await db
      .prepare(
        `UPDATE addons SET failing_since = COALESCE(failing_since, ?1), last_checked_at = ?2,
           status = CASE WHEN status = 'visible' AND ?3 = 1 THEN 'offline' ELSE status END
         WHERE id = ?4 AND ${LIVE}`,
      )
      .bind(failingSince, nowIso, offlineDue ? 1 : 0, row.id)
      .run();
  } else if (plan.kind === 'hide') {
    await db
      .prepare(`UPDATE addons SET status = 'hidden', last_checked_at = ? WHERE id = ? AND ${LIVE}`)
      .bind(nowIso, row.id)
      .run();
  } else {
    await db
      .prepare(
        `UPDATE addons SET name = ?, version = ?, resources = ?, catalog_names = ?,
           configuration_required = ?, configure_url = ?, license = ?, license_locked = ?,
           status = 'visible', failing_since = NULL, last_checked_at = ?, updated_at = ?
         WHERE id = ? AND ${LIVE}`,
      )
      .bind(...(plan.values as (string | number | null)[]), row.id)
      .run();
  }
}

export async function runRefresh(deps: Deps): Promise<{ checked: number; failed: number }> {
  const db = deps.env.DB;
  if (!db) return { checked: 0, failed: 0 };
  const nowMs = deps.now();
  const { results } = await db
    .prepare(
      `SELECT * FROM addons WHERE status IN ('visible', 'offline') AND last_checked_at < ?
       ORDER BY last_checked_at ASC LIMIT ?`,
    )
    .bind(isoAt(nowMs - RECHECK_AFTER_MS), BATCH_SIZE)
    .all<AddonRow>();

  const settled = await Promise.allSettled(results.map((row) => refreshOne(deps, db, row)));
  const failed = settled.filter((s) => s.status === 'rejected').length;
  for (const entry of settled) {
    if (entry.status === 'rejected') console.error('refresh failed');
  }

  const cutoff = isoAt(nowMs - VISITOR_RETENTION_MS);
  await db.batch([
    db
      .prepare(
        'UPDATE addons SET visitor_key = NULL WHERE visitor_key IS NOT NULL AND published_at < ?',
      )
      .bind(cutoff),
    db.prepare('DELETE FROM reports WHERE created_at < ?').bind(cutoff),
    db.prepare('DELETE FROM publish_log WHERE created_at < ?').bind(cutoff),
  ]);
  return { checked: results.length, failed };
}
