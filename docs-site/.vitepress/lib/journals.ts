// Journal list read from the repo: H1 of each docs/journal/NNN-*.md, task and status columns of
// docs/journal/README.md, and a tag naming the PLAN section (Nền tảng, W1, …) that owns the journal's
// first task. Shared by the sidebar and the journal filter page, so both always agree.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePlan } from './plan';

/** Section for journals whose first task is missing from PLAN; listed last so the drift is visible. */
export const UNPLANNED_SECTION = 'Chưa gắn task trong PLAN';

export interface JournalInfo {
  num: string;
  slug: string;
  title: string;
  tasks: string;
  /** Short tag: "W1" for a wave, otherwise a short name of the PLAN section. */
  tag: string;
  /** Full PLAN section title, e.g. "Đợt W1 — Tài khoản & dữ liệu đọc (39 route)". */
  section: string;
  waiting: boolean;
  status: string;
}

export interface JournalTag {
  tag: string;
  label: string;
}

export interface JournalList {
  journals: JournalInfo[];
  /** Tags in PLAN order, only those used by at least one journal. */
  tags: JournalTag[];
}

export function readJournals(repoRoot: string): JournalList {
  const dir = join(repoRoot, 'docs', 'journal');
  const rows = journalRows(readFileSync(join(dir, 'README.md'), 'utf8'));
  const plan = parsePlan(
    readFileSync(join(repoRoot, 'docs', 'PLAN.md'), 'utf8'),
  );
  const sectionOf = new Map<string, string>();
  for (const g of plan.groups)
    for (const t of g.tasks) sectionOf.set(t.id, g.title);

  const journals = readdirSync(dir)
    .filter((name) => /^\d{3}-.+\.md$/.test(name))
    .sort()
    .map((f): JournalInfo => {
      const num = f.slice(0, 3);
      const row = rows.get(num);
      const tasks = row?.task ?? '';
      const firstTask = /[A-Z]+-\d+/.exec(tasks)?.[0];
      const section =
        (firstTask && sectionOf.get(firstTask)) || UNPLANNED_SECTION;
      const h1 =
        /^#\s+(.+)$/m.exec(readFileSync(join(dir, f), 'utf8'))?.[1] ?? f;
      const status = row?.status ?? '';
      return {
        num,
        slug: f.replace(/\.md$/, ''),
        title: h1.replace(/^\d{3}\s*[—-]\s*/, ''),
        tasks,
        tag: sectionTag(section),
        section,
        waiting: status.includes('chờ'),
        status,
      };
    });

  const order = [...plan.groups.map((g) => g.title), UNPLANNED_SECTION];
  const used = new Set(journals.map((j) => j.section));
  const tags = order
    .filter((s) => used.has(s))
    .map((s) => ({ tag: sectionTag(s), label: sectionLabel(s) }));
  return { journals, tags };
}

/** "Đợt W1 — Tài khoản & dữ liệu đọc (39 route)" -> "W1 — Tài khoản & dữ liệu đọc"; "Nền tảng — dùng chung…" -> "Nền tảng". */
export function sectionLabel(section: string): string {
  const parts = section
    .replace(/\s*\([^)]*\)/g, '')
    .split(/\s+—\s+/)
    .map((p) => p.trim());
  const wave = /^Đợt\s+(W\d+)$/.exec(parts[0] ?? '');
  return wave ? `${wave[1]} — ${parts[1] ?? ''}`.trim() : (parts[0] ?? section);
}

/** Short enough for a sidebar chip: "W1", "Nền tảng", "Tách DB", "Song song". */
export function sectionTag(section: string): string {
  const label = sectionLabel(section);
  const wave = /^(W\d+)\b/.exec(label);
  if (wave) return wave[1]!;
  if (/^Tách database/.test(label)) return 'Tách DB';
  if (/^Song song/.test(label)) return 'Song song';
  return label;
}

function journalRows(
  readme: string,
): Map<string, { task: string; status: string }> {
  const map = new Map<string, { task: string; status: string }>();
  for (const line of readme.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (/^\d{3}$/.test(cells[1] ?? ''))
      map.set(cells[1]!, {
        task: cells[3] ?? '',
        status: cells[cells.length - 2] ?? '',
      });
  }
  return map;
}
