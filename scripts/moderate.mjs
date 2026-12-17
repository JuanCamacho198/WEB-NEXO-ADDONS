// Maintainer moderation over `wrangler d1 execute`. No admin endpoint exists on purpose.
// Usage: bun run moderate <list|show|hide|restore|remove> [id] [--local]
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const DATABASE = 'nexo-addons-community';
const COMMANDS = ['list', 'show', 'hide', 'restore', 'remove'];

export function validateId(id) {
  if (typeof id !== 'string' || id.length === 0 || Array.from(id).length > 128) {
    throw new Error('id must be 1 to 128 characters');
  }
  if (/[\p{Cc}\p{Cf}/]/u.test(id) || id !== id.trim()) {
    throw new Error('id has a control character, "/" or edge whitespace');
  }
  return id;
}

export const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;

const REPORTS_SINCE = 'COALESCE(a.reviewed_at, a.published_at)';

export function buildSql(command, id, nowIso = new Date().toISOString()) {
  if (command === 'list') {
    return `SELECT a.id, a.status, a.name, a.version, a.published_at,
      (SELECT COUNT(*) FROM reports r WHERE r.addon_id = a.id AND r.created_at >= ${REPORTS_SINCE}) AS reports
      FROM addons a
      ORDER BY (a.status = 'hidden') DESC, reports DESC, a.published_at DESC LIMIT 100`;
  }
  const safe = quote(validateId(id));
  switch (command) {
    case 'show':
      return `SELECT a.id, a.status, a.name, a.version, a.author, a.license, a.install_url,
        a.published_at, a.last_checked_at, a.failing_since, a.reviewed_at,
        r.reason AS report_reason, r.note AS report_note, r.created_at AS report_at
        FROM addons a LEFT JOIN reports r ON r.addon_id = a.id
        WHERE a.id = ${safe} ORDER BY r.created_at DESC LIMIT 50`;
    case 'hide':
      return `UPDATE addons SET status = 'hidden' WHERE id = ${safe} AND status <> 'removed'`;
    case 'restore':
      return `UPDATE addons SET status = 'visible', failing_since = NULL, reviewed_at = ${quote(nowIso)} WHERE id = ${safe}`;
    case 'remove':
      return `UPDATE addons SET status = 'removed' WHERE id = ${safe}`;
    default:
      throw new Error(`unknown command: ${command}`);
  }
}

export const stripControl = (text) =>
  String(text).replace(/[\p{Cc}\p{Cf}]/gu, (char) => (char === '\n' ? ' ' : ''));

export function runnerFor(platform = process.platform) {
  return platform === 'win32' ? 'bunx.exe' : 'bunx';
}

export function wranglerArgs(sql, local) {
  return [
    'wrangler@4',
    'd1',
    'execute',
    DATABASE,
    local ? '--local' : '--remote',
    '--json',
    '--command',
    sql,
  ];
}

function printRows(rows) {
  if (rows.length === 0) return console.log('(no rows)');
  for (const row of rows) {
    console.log(
      Object.entries(row)
        .filter(([, value]) => value !== null)
        .map(([key, value]) => `${key}=${stripControl(value)}`)
        .join('  '),
    );
  }
}

function main(argv) {
  const local = argv.includes('--local');
  const [command, id] = argv.filter((arg) => !arg.startsWith('--'));
  if (!COMMANDS.includes(command)) {
    console.error(`usage: bun run moderate <${COMMANDS.join('|')}> [id] [--local]`);
    return 2;
  }
  let sql;
  try {
    sql = buildSql(command, id);
  } catch (err) {
    console.error(stripControl(err.message));
    return 2;
  }
  const result = spawnSync(runnerFor(), wranglerArgs(sql, local), {
    shell: false,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    console.error(stripControl(result.stderr || result.error?.message || 'wrangler failed'));
    return 1;
  }
  const start = result.stdout.indexOf('[');
  const payload = JSON.parse(result.stdout.slice(start));
  for (const entry of payload) {
    if (entry.results?.length) printRows(entry.results);
    else console.log('ok');
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
