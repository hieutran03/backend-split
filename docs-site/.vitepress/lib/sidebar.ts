// Sidebar built from the repo itself, so it never drifts from docs/:
//  - journal entries: H1 of each docs/journal/NNN-*.md + task and status columns of docs/journal/README.md,
//    grouped by the PLAN section (Nền tảng, Đợt W1, …) that owns the journal's first task
//  - spec sections: the artifact's own table of contents (<nav class="nav">)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DefaultTheme } from 'vitepress';
import { SPEC_ROUTE } from './links';
import { parsePlan } from './plan';

/** Group for journals whose first task is missing from PLAN; shown last so the drift is visible. */
export const UNPLANNED_GROUP = 'Chưa gắn task trong PLAN';

interface JournalEntry {
  item: DefaultTheme.SidebarItem;
  waiting: boolean;
}

export function journalItems(repoRoot: string): DefaultTheme.SidebarItem[] {
  const dir = join(repoRoot, 'docs', 'journal');
  const rows = journalRows(readFileSync(join(dir, 'README.md'), 'utf8'));
  const plan = parsePlan(
    readFileSync(join(repoRoot, 'docs', 'PLAN.md'), 'utf8'),
  );
  const sectionOf = new Map<string, string>();
  for (const g of plan.groups)
    for (const t of g.tasks) sectionOf.set(t.id, g.title);

  const groups = new Map<string, JournalEntry[]>();
  for (const g of plan.groups) groups.set(g.title, []);
  groups.set(UNPLANNED_GROUP, []);

  for (const f of readdirSync(dir)
    .filter((name) => /^\d{3}-.+\.md$/.test(name))
    .sort()) {
    const num = f.slice(0, 3);
    const row = rows.get(num);
    const firstTask = /[A-Z]+-\d+/.exec(row?.task ?? '')?.[0];
    const section = (firstTask && sectionOf.get(firstTask)) || UNPLANNED_GROUP;
    const h1 = /^#\s+(.+)$/m.exec(readFileSync(join(dir, f), 'utf8'))?.[1] ?? f;
    const title = h1.replace(/^\d{3}\s*[—-]\s*/, '');
    const waiting = row?.status.includes('chờ') ?? false;
    const badge = waiting ? ' <span class="sb-badge">chờ duyệt</span>' : '';
    groups.get(section)!.push({
      waiting,
      item: {
        text: `${num} · ${inlineHtml(title)}${badge}`,
        link: `/docs/journal/${f.replace(/\.md$/, '')}`,
      },
    });
  }

  // Every group starts collapsed; VitePress opens the one holding the current page by itself.
  return [...groups]
    .filter(([, entries]) => entries.length > 0)
    .map(([section, entries]) => {
      const waiting = entries.filter((e) => e.waiting).length;
      const badge = waiting
        ? ` <span class="sb-badge">${waiting} chờ</span>`
        : '';
      return {
        text: `${escapeHtml(groupLabel(section))} <span class="sb-count">${entries.length}</span>${badge}`,
        collapsed: true,
        items: entries.map((e) => e.item),
      };
    });
}

/** "Đợt W1 — Tài khoản & dữ liệu đọc (39 route)" -> "W1 — Tài khoản & dữ liệu đọc"; "Nền tảng — dùng chung…" -> "Nền tảng". */
export function groupLabel(section: string): string {
  const parts = section
    .replace(/\s*\([^)]*\)/g, '')
    .split(/\s+—\s+/)
    .map((p) => p.trim());
  const wave = /^Đợt\s+(W\d+)$/.exec(parts[0] ?? '');
  return wave ? `${wave[1]} — ${parts[1] ?? ''}`.trim() : (parts[0] ?? section);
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

function inlineHtml(s: string): string {
  return escapeHtml(s).replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function specItems(specHtml: string): DefaultTheme.SidebarItem[] {
  const nav = /<nav class="nav"[\s\S]*?<\/nav>/.exec(specHtml)?.[0] ?? '';
  const items: DefaultTheme.SidebarItem[] = [];
  for (const m of nav.matchAll(
    /<a href="#([^"]+)"><span class="k">([^<]*)<\/span>([^<]*)<\/a>/g,
  )) {
    items.push({
      text: `${m[2]} · ${m[3]!.trim()}`,
      link: `${SPEC_ROUTE}#${m[1]}`,
    });
  }
  return items;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
