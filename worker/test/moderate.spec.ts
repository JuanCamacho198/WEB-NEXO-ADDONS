import { describe, expect, it } from 'vitest';
import {
  buildSql,
  quote,
  runnerFor,
  stripControl,
  validateId,
  wranglerArgs,
} from '../../scripts/moderate.mjs';
import { createTestDb } from './d1';

const NOW = '2026-12-17T00:00:00.000Z';

function seed(id: string) {
  const { raw } = createTestDb();
  raw
    .prepare(
      `INSERT INTO addons (id, name, version, author, license, category, languages, install_url,
         resources, catalog_names, manage_key_hash, published_at, updated_at, last_checked_at)
       VALUES (?, 'N', '1', 'x', 'x', 'wikis', '["es"]', 'https://a.example.com/m.json', '[]', '[]', 'h', 't', 't', 't')`,
    )
    .run(id);
  raw
    .prepare(
      "INSERT INTO addons (id, name, version, author, license, category, languages, install_url, resources, catalog_names, manage_key_hash, published_at, updated_at, last_checked_at) VALUES ('bystander', 'B', '1', 'x', 'x', 'wikis', '[\"es\"]', 'https://b.example.com/m.json', '[]', '[]', 'h', 't', 't', 't')",
    )
    .run();
  return raw;
}

const statuses = (raw: ReturnType<typeof seed>) =>
  Object.fromEntries(
    (raw.prepare('SELECT id, status FROM addons').all() as { id: string; status: string }[]).map(
      (r) => [r.id, r.status],
    ),
  );

describe('moderate script', () => {
  const nasty = [
    "x'; DROP TABLE addons; --",
    "' OR '1'='1",
    "a'' b",
    'semi;colon -- comment',
    'ünï "quoted" \\ back',
  ];

  it.each(nasty)('treats %s as plain data in every statement', (id) => {
    for (const command of ['hide', 'restore', 'remove', 'show']) {
      const raw = seed(id);
      const sql = buildSql(command, id, NOW);
      raw.exec(sql);
      const after = statuses(raw);
      expect(Object.keys(after).sort()).toEqual([id, 'bystander'].sort());
      expect(after.bystander).toBe('visible');
      if (command !== 'show') {
        expect(after[id]).toBe({ hide: 'hidden', restore: 'visible', remove: 'removed' }[command]);
      }
    }
  });

  it('restore stamps reviewed_at with the given time', () => {
    const raw = seed('a');
    raw.exec(buildSql('hide', 'a'));
    raw.exec(buildSql('restore', 'a', NOW));
    expect(raw.prepare("SELECT reviewed_at FROM addons WHERE id = 'a'").get()).toEqual({
      reviewed_at: NOW,
    });
  });

  it('list shows hidden addons first, with report counts', () => {
    const raw = seed('a');
    raw.exec("UPDATE addons SET status = 'hidden' WHERE id = 'a'");
    raw.exec(
      "INSERT INTO reports VALUES ('a', 'v1', 'broken', NULL, 'u'), ('a', 'v2', 'broken', NULL, 'u')",
    );
    const rows = raw.prepare(buildSql('list')).all() as { id: string; reports: number }[];
    expect(rows[0]).toMatchObject({ id: 'a', reports: 2 });
  });

  it('rejects ids that are empty, long, or carry control characters or slashes', () => {
    for (const bad of ['', 'x'.repeat(129), 'a\nb', 'a\u001b[31mb', 'a/b', ' a', 'a\u202eb']) {
      expect(() => validateId(bad)).toThrow();
      expect(() => buildSql('hide', bad)).toThrow();
    }
    expect(() => buildSql('explode', 'a')).toThrow();
  });

  it('quotes by doubling single quotes and never uses a shell', () => {
    expect(quote("a'b")).toBe("'a''b'");
    expect(wranglerArgs("x'; --", true)).toContain("x'; --");
    expect(runnerFor('win32')).toBe('bunx.exe');
    expect(runnerFor('linux')).toBe('bunx');
    expect(wranglerArgs('s', false)).toContain('--remote');
    expect(wranglerArgs('s', true)).toContain('--local');
  });

  it('strips terminal control sequences from printed text', () => {
    expect(stripControl('a\u001b[31mred\u0007\u202e!')).toBe('a[31mred!');
  });
});
