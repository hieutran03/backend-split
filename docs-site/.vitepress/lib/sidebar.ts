// Sidebar built from the repo itself, so it never drifts from docs/:
//  - journal entries: H1 of each docs/journal/NNN-*.md + status column of docs/journal/README.md
//  - spec sections: the artifact's own table of contents (<nav class="nav">)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DefaultTheme } from 'vitepress';
import { SPEC_ROUTE } from './links';

export function journalItems(repoRoot: string): DefaultTheme.SidebarItem[] {
  const dir = join(repoRoot, 'docs', 'journal');
  const status = journalStatus(readFileSync(join(dir, 'README.md'), 'utf8'));
  return readdirSync(dir)
    .filter((f) => /^\d{3}-.+\.md$/.test(f))
    .sort()
    .map((f) => {
      const num = f.slice(0, 3);
      const h1 =
        /^#\s+(.+)$/m.exec(readFileSync(join(dir, f), 'utf8'))?.[1] ?? f;
      const title = h1.replace(/^\d{3}\s*[—-]\s*/, '');
      const waiting = status.get(num)?.includes('chờ');
      const badge = waiting ? ' <span class="sb-badge">chờ duyệt</span>' : '';
      const html = escapeHtml(title).replace(/`([^`]+)`/g, '<code>$1</code>');
      return {
        text: `${num} · ${html}${badge}`,
        link: `/docs/journal/${f.replace(/\.md$/, '')}`,
      };
    });
}

function journalStatus(readme: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const line of readme.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (/^\d{3}$/.test(cells[1] ?? ''))
      map.set(cells[1]!, cells[cells.length - 2] ?? '');
  }
  return map;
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
