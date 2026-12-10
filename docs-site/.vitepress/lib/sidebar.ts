// Sidebar built from the repo itself, so it never drifts from docs/:
//  - journal entries (lib/journals.ts) in collapsible blocks of ten (001–010, 011–020, …); each entry carries
//    a tag naming its PLAN section (W1, Nền tảng, …), and the /nhat-ky page filters by that tag
//  - spec sections: the artifact's own table of contents (<nav class="nav">)
import type { DefaultTheme } from 'vitepress';
import { readJournals, type JournalInfo } from './journals';
import { SPEC_ROUTE } from './links';

/** Journals per sidebar block. */
export const BLOCK_SIZE = 10;

export function journalItems(repoRoot: string): DefaultTheme.SidebarItem[] {
  const blocks = new Map<number, JournalInfo[]>();
  for (const j of readJournals(repoRoot).journals) {
    const block = Math.floor((Number(j.num) - 1) / BLOCK_SIZE);
    blocks.set(block, [...(blocks.get(block) ?? []), j]);
  }

  // Every block starts collapsed; VitePress opens the one holding the current page by itself.
  return [...blocks]
    .sort(([a], [b]) => a - b)
    .map(([block, journals]) => {
      const from = pad(block * BLOCK_SIZE + 1);
      const to = pad((block + 1) * BLOCK_SIZE);
      const waiting = journals.filter((j) => j.waiting).length;
      const badge = waiting
        ? ` <span class="sb-badge">${waiting} chờ</span>`
        : '';
      return {
        text: `${from}–${to} <span class="sb-count">${journals.length}</span>${badge}`,
        collapsed: true,
        items: journals.map((j) => ({
          text:
            `${j.num} · ${inlineHtml(j.title)}` +
            ` <span class="sb-tag" title="${escapeHtml(j.section)}">${escapeHtml(j.tag)}</span>` +
            (j.waiting
              ? ' <span class="sb-badge" title="chờ duyệt">chờ</span>'
              : ''),
          link: `/docs/journal/${j.slug}`,
        })),
      };
    });
}

function pad(n: number): string {
  return String(n).padStart(3, '0');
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
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
