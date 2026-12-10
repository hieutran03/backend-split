// Link handling for repo markdown rendered by VitePress.
//
// Docs keep plain relative links so they also work in VS Code and on the git host.
// Here we only change what the site cannot serve as a page:
//  - the spec artifact copy (docs/spec/*.html) -> the /spec page that frames it
//  - any other repo file (src/*.ts, *.sql, folders...) -> vscode://file/... (opens in VS Code)
// Targets that do not exist are collected and fail the build (see checkBuiltSite).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';

export const SPEC_FILE = 'docs/spec/chatbot-backend-split.html';
export const SPEC_ROUTE = '/spec';
export const SPEC_RAW_URL = '/raw/chatbot-backend-split.html';

export interface LinkState {
  repoRoot: string;
  isPage: (repoRelPath: string) => boolean;
  missing: Set<string>;
}

const PROTOCOL = /^[a-z][a-z0-9+.-]*:/i;

export function toRepoRel(repoRoot: string, absPath: string): string {
  return relative(repoRoot, absPath).split(sep).join('/');
}

/** Returns the new href (and whether it leaves the site), or null to keep the link as is. */
export function rewriteRepoLink(
  href: string,
  fromRepoRel: string,
  state: LinkState,
): { href: string; leavesSite: boolean } | null {
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('/') ||
    PROTOCOL.test(href)
  )
    return null;
  const hashAt = href.indexOf('#');
  const rawPath = (hashAt >= 0 ? href.slice(0, hashAt) : href).replace(
    /\?.*$/,
    '',
  );
  const hash = hashAt >= 0 ? href.slice(hashAt + 1) : '';
  let target = posix.normalize(
    posix.join(posix.dirname(fromRepoRel), safeDecode(rawPath)),
  );
  if (target.endsWith('/')) target = target.slice(0, -1);
  if (target.startsWith('..')) {
    state.missing.add(`${fromRepoRel}: ${href} (outside the repo)`);
    return null;
  }
  if (target === SPEC_FILE)
    return { href: SPEC_ROUTE + (hash ? `#${hash}` : ''), leavesSite: false };
  if (target.endsWith('.md') && state.isPage(target)) return null;

  const abs = join(state.repoRoot, target);
  if (!existsSync(abs)) {
    state.missing.add(`${fromRepoRel}: ${href}`);
    return null;
  }
  const line = /^L(\d+)/.exec(hash)?.[1];
  const fileUrl = `vscode://file/${abs.split(sep).join('/')}${line ? `:${line}` : ''}`;
  return { href: fileUrl, leavesSite: true };
}

function safeDecode(s: string): string {
  try {
    return decodeURI(s);
  } catch {
    return s;
  }
}

/** Ids a link into the spec may target: static ids plus #seq-<id> / #ar-<slug> that the page's JS opens. */
export function specAnchorExists(
  specHtml: string,
  staticIds: Set<string>,
  anchor: string,
): boolean {
  if (staticIds.has(anchor)) return true;
  const m = /^(seq|ar)-([a-z0-9-]+)$/.exec(anchor);
  if (!m) return false;
  const key = m[1] === 'seq' ? m[2] : anchor;
  return specHtml.includes(`"${key}"`) || specHtml.includes(`'${key}'`);
}

export function collectIds(html: string): Set<string> {
  const ids = new Set<string>();
  for (const m of html.matchAll(/\sid="([^"]+)"/g))
    ids.add(decodeEntities(m[1]!));
  return ids;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * After `vitepress build`: every internal link with a #hash must point at an id that exists on the
 * target page (VitePress itself only checks that the page exists). Returns the broken links.
 */
export function checkBuiltSite(outDir: string, specHtml: string): string[] {
  const pages = new Map<string, Set<string>>();
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'assets') walk(p);
      } else if (e.name.endsWith('.html')) {
        pages.set(
          '/' + toRepoRel(outDir, p),
          collectIds(readFileSync(p, 'utf8')),
        );
      }
    }
  };
  walk(outDir);
  const specIds = collectIds(specHtml);
  const broken: string[] = [];
  for (const [page, ids] of pages) {
    if (page.startsWith('/raw/')) continue;
    const html = readFileSync(join(outDir, page), 'utf8');
    for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
      const href = decodeEntities(m[1]!);
      if (PROTOCOL.test(href) || href.startsWith('//') || !href.includes('#'))
        continue;
      const [path = '', rawHash = ''] = href.split('#', 2);
      if (!rawHash) continue;
      const hash = safeDecodeComponent(rawHash);
      if (path === SPEC_ROUTE) {
        if (!specAnchorExists(specHtml, specIds, hash))
          broken.push(`${page}: ${href}`);
        continue;
      }
      const targetIds = path === '' ? ids : pages.get(pageFile(path));
      if (!targetIds) continue; // missing pages are reported by VitePress' own dead-link check
      if (!targetIds.has(hash)) broken.push(`${page}: ${href}`);
    }
  }
  return broken;
}

function pageFile(path: string): string {
  if (path.endsWith('/')) return `${path}index.html`;
  return path.endsWith('.html') ? path : `${path}.html`;
}

function safeDecodeComponent(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
