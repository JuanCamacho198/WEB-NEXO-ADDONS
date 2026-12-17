import type { CommunityAddon } from '../src/community/contract';
import type { AddonCategory, AddonLang } from '../src/data/addons';

export type Status = 'visible' | 'hidden' | 'offline' | 'removed';

export interface AddonRow {
  id: string;
  name: string;
  version: string;
  author: string;
  license: string;
  license_locked: number;
  description_es: string | null;
  description_en: string | null;
  category: string;
  languages: string;
  install_url: string;
  resources: string;
  catalog_names: string;
  configuration_required: number;
  configure_url: string | null;
  status: Status;
  manage_key_hash: string;
  visitor_key: string | null;
  published_at: string;
  updated_at: string;
  last_checked_at: string;
  failing_since: string | null;
  reviewed_at: string | null;
}

export const LIST_LIMIT = 200;

export function toCommunityAddon(row: AddonRow): CommunityAddon {
  return {
    id: row.id,
    name: row.name,
    version: row.version,
    author: row.author,
    license: row.license,
    description: {
      ...(row.description_es ? { es: row.description_es } : {}),
      ...(row.description_en ? { en: row.description_en } : {}),
    },
    category: row.category as AddonCategory,
    languages: JSON.parse(row.languages) as AddonLang[],
    installUrl: row.install_url,
    resources: JSON.parse(row.resources) as string[],
    catalogNames: JSON.parse(row.catalog_names) as string[],
    configurationRequired: row.configuration_required === 1,
    configureUrl: row.configure_url,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    lastCheckedAt: row.last_checked_at,
  };
}

export const isUniqueViolation = (err: unknown): boolean =>
  err instanceof Error && /UNIQUE constraint failed/i.test(err.message);

export async function listVisible(db: D1Database): Promise<AddonRow[]> {
  const { results } = await db
    .prepare(`SELECT * FROM addons WHERE status = 'visible' ORDER BY published_at DESC, id LIMIT ?`)
    .bind(LIST_LIMIT)
    .all<AddonRow>();
  return results;
}

export function findById(db: D1Database, id: string): Promise<AddonRow | null> {
  return db.prepare('SELECT * FROM addons WHERE id = ?').bind(id).first<AddonRow>();
}

/** Rows that could collide with a new listing: same id (any case) or same URL. */
export async function findConflicts(
  db: D1Database,
  id: string,
  installUrl: string,
): Promise<{ byId: AddonRow | null; byUrl: AddonRow | null }> {
  const { results } = await db
    .prepare('SELECT * FROM addons WHERE lower(id) = lower(?) OR install_url = ?')
    .bind(id, installUrl)
    .all<AddonRow>();
  const byId = results.find((row) => row.id.toLowerCase() === id.toLowerCase()) ?? null;
  const byUrl = results.find((row) => row.install_url === installUrl) ?? null;
  // The same listing matching on both is a repeat of this URL, not an id clash.
  return { byId: byId && byUrl && byId.id === byUrl.id ? null : byId, byUrl };
}

export async function publishCounts(
  db: D1Database,
  visitor: string,
  sinceIso: string,
): Promise<{ mine: number; total: number }> {
  const row = await db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM publish_log WHERE visitor_key = ?1 AND created_at > ?2) AS mine,
         (SELECT COUNT(*) FROM publish_log WHERE created_at > ?2) AS total`,
    )
    .bind(visitor, sinceIso)
    .first<{ mine: number; total: number }>();
  return { mine: row?.mine ?? 0, total: row?.total ?? 0 };
}

export function insertAddon(db: D1Database, row: AddonRow, nowIso: string): Promise<unknown> {
  const insert = db
    .prepare(
      `INSERT INTO addons (id, name, version, author, license, license_locked, description_es,
         description_en, category, languages, install_url, resources, catalog_names,
         configuration_required, configure_url, status, manage_key_hash, visitor_key,
         published_at, updated_at, last_checked_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'visible', ?, ?, ?, ?, ?)`,
    )
    .bind(
      row.id,
      row.name,
      row.version,
      row.author,
      row.license,
      row.license_locked,
      row.description_es,
      row.description_en,
      row.category,
      row.languages,
      row.install_url,
      row.resources,
      row.catalog_names,
      row.configuration_required,
      row.configure_url,
      row.manage_key_hash,
      row.visitor_key,
      row.published_at,
      row.updated_at,
      row.last_checked_at,
    );
  const log = db
    .prepare('INSERT INTO publish_log (visitor_key, created_at) VALUES (?, ?)')
    .bind(row.visitor_key, nowIso);
  return db.batch([insert, log]);
}

export async function updateDetails(
  db: D1Database,
  id: string,
  fields: Pick<
    AddonRow,
    'author' | 'license' | 'description_es' | 'description_en' | 'category' | 'languages'
  >,
  nowIso: string,
): Promise<void> {
  await db
    .prepare(
      `UPDATE addons SET author = ?, license = ?, description_es = ?, description_en = ?,
         category = ?, languages = ?, updated_at = ? WHERE id = ?`,
    )
    .bind(
      fields.author,
      fields.license,
      fields.description_es,
      fields.description_en,
      fields.category,
      fields.languages,
      nowIso,
      id,
    )
    .run();
}

export async function deleteAddon(db: D1Database, id: string): Promise<void> {
  await db.batch([
    db.prepare('DELETE FROM reports WHERE addon_id = ?').bind(id),
    db.prepare('DELETE FROM addons WHERE id = ?').bind(id),
  ]);
}

/** Records the report and hides the addon once enough distinct visitors flagged it. */
export async function addReport(
  db: D1Database,
  row: AddonRow,
  report: { visitor: string; reason: string; note: string | null },
  nowIso: string,
  threshold: number,
): Promise<void> {
  const [, countResult] = await db.batch([
    db
      .prepare(
        `INSERT INTO reports (addon_id, visitor_key, reason, note, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5)
         ON CONFLICT (addon_id, visitor_key)
         DO UPDATE SET reason = ?3, note = ?4, created_at = ?5`,
      )
      .bind(row.id, report.visitor, report.reason, report.note, nowIso),
    db
      .prepare('SELECT COUNT(*) AS n FROM reports WHERE addon_id = ? AND created_at >= ?')
      .bind(row.id, row.reviewed_at ?? row.published_at),
  ]);
  const count = (countResult.results[0] as { n: number } | undefined)?.n ?? 0;
  if (count >= threshold) {
    await db
      .prepare(
        `UPDATE addons SET status = 'hidden' WHERE id = ? AND status IN ('visible', 'offline')`,
      )
      .bind(row.id)
      .run();
  }
}
