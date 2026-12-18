// Local reading site for the repo's docs (docs-site/README.md). Pages are the repo's own markdown files,
// served at their repo path (docs/PLAN.md -> /docs/PLAN), so relative links between docs work unchanged.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitepress';
import {
  SPEC_FILE,
  SPEC_RAW_URL,
  checkBuiltSite,
  rewriteRepoLink,
  toRepoRel,
  type LinkState,
} from './lib/links';
import { journalItems, specItems } from './lib/sidebar';

const siteRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = resolve(siteRoot, '..');
const specPath = join(repoRoot, SPEC_FILE);
const specHtml = readFileSync(specPath, 'utf8');

// Markdown files that become pages; everything else in the repo opens in VS Code.
const srcExclude = [
  '.claude/**',
  'src/**',
  'test/**',
  'scripts/**',
  'logs/**',
  'coverage/**',
  'dev-ui/src/**',
  'docs-site/.vitepress/**',
  'CLAUDE.md',
];
const pageRe =
  /^(docs\/.+|dev-ui\/README|docs-site\/README|README|AGENTS)\.md$/;
const links: LinkState = {
  repoRoot,
  isPage: (rel) => pageRe.test(rel),
  missing: new Set(),
};

// GitHub / VS Code heading ids (keep Vietnamese letters, drop punctuation), so `#điểm-tranh-cãi`
// works in the site, in VS Code preview and on the git host alike.
function githubSlug(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

// Dev server: serve the spec copy as a standalone page for the /spec iframe.
function specRaw(): Plugin {
  return {
    name: 'spec-raw',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== SPEC_RAW_URL) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(readFileSync(specPath));
      });
    },
  };
}

// Pages are compiled from files outside docs-site/ (repo root has no `vue` installed), so resolve
// `vue` and its subpaths as if they were imported from docs-site/.
function vueFromSite(): Plugin {
  const siteImporter = join(siteRoot, 'package.json');
  return {
    name: 'vue-from-docs-site',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (
        !/^(vue|@vue\/[^/]+)(\/|$)/.test(source) ||
        !importer ||
        importer.startsWith(siteRoot)
      )
        return null;
      return this.resolve(source, siteImporter, { ...options, skipSelf: true });
    },
  };
}

export default defineConfig({
  lang: 'vi-VN',
  title: 'Backend Split — tài liệu',
  description: 'PLAN, nhật ký, spec và tài liệu tra cứu của backend NestJS',
  srcDir: '..',
  srcExclude,
  rewrites: { 'docs-site/pages/:page': ':page' },
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: 'localhostLinks', // README points at the running backend / dev-ui

  markdown: {
    anchor: { slugify: githubSlug },
    config(md) {
      const vitepressLinkOpen = md.renderer.rules.link_open!;
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]!;
        const href = token.attrGet('href');
        const file = (env.realPath ?? env.path) as string | undefined;
        if (href && file) {
          const next = rewriteRepoLink(href, toRepoRel(repoRoot, file), links);
          if (next) {
            token.attrSet('href', next.href);
            if (next.leavesSite) {
              token.attrSet('target', '_self'); // VitePress leaves links that have a target alone
              token.attrSet('title', 'Mở trong VS Code');
              token.attrJoin('class', 'vscode-link');
            }
          }
        }
        return vitepressLinkOpen(tokens, idx, options, env, self);
      };
    },
  },
  vite: { plugins: [specRaw(), vueFromSite()] },
  async buildEnd(site) {
    const raw = join(site.outDir, SPEC_RAW_URL);
    mkdirSync(dirname(raw), { recursive: true });
    copyFileSync(specPath, raw);
    const problems = [
      ...[...links.missing].map((l) => `missing file: ${l}`),
      ...checkBuiltSite(site.outDir, specHtml).map(
        (l) => `missing anchor: ${l}`,
      ),
    ];
    if (problems.length) {
      throw new Error(
        `docs-site: ${problems.length} broken link(s)\n  ${problems.join('\n  ')}`,
      );
    }
  },
  themeConfig: {
    nav: [
      { text: 'Hướng dẫn đọc', link: '/docs/huong-dan-doc' },
      { text: 'Tiến độ', link: '/tien-do' },
      { text: 'PLAN', link: '/docs/PLAN' },
      { text: 'Nhật ký', link: '/nhat-ky' },
      { text: 'Spec', link: '/spec' },
    ],
    sidebar: [
      {
        text: 'Bắt đầu',
        items: [
          { text: 'Hướng dẫn đọc & duyệt', link: '/docs/huong-dan-doc' },
          { text: 'Hướng dẫn cho agent', link: '/docs/huong-dan-agent' },
          { text: 'Tiến độ (từ PLAN)', link: '/tien-do' },
          { text: 'PLAN — kế hoạch & trạng thái', link: '/docs/PLAN' },
          { text: 'Luật làm việc (AGENTS)', link: '/AGENTS' },
          { text: 'README repo', link: '/README' },
        ],
      },
      {
        text: 'Nhật ký chức năng',
        collapsed: false,
        items: [
          { text: 'Lọc theo đợt / trạng thái', link: '/nhat-ky' },
          { text: 'Danh sách & điểm tranh cãi', link: '/docs/journal/README' },
          ...journalItems(repoRoot),
        ],
      },
      {
        text: 'Thiết kế',
        collapsed: true,
        items: [
          { text: 'Thuật ngữ', link: '/docs/glossary' },
          { text: 'Kiến trúc code', link: '/docs/architecture' },
          { text: 'Tách database & kênh giao tiếp', link: '/docs/integration' },
          { text: 'Thêm một module', link: '/docs/how-to-add-a-module' },
          { text: 'Mock AI Engine', link: '/docs/ai-engine-mock' },
          { text: 'Script demo', link: '/docs/demo' },
          { text: 'dev-ui', link: '/dev-ui/README' },
        ],
      },
      {
        text: 'Tra cứu',
        collapsed: true,
        items: [
          { text: 'Route mapping', link: '/docs/reference/route-mapping' },
          { text: 'Database schema', link: '/docs/reference/database-schema' },
          { text: 'Hợp đồng Engine', link: '/docs/reference/engine-contract' },
          { text: 'Bản sao spec & cách đồng bộ', link: '/docs/spec/README' },
          { text: 'Trang đọc tài liệu này', link: '/docs-site/README' },
        ],
      },
      { text: 'Spec (artifact)', collapsed: true, items: specItems(specHtml) },
    ],
    outline: { level: [2, 3], label: 'Trên trang này' },
    search: { provider: 'local' },
    docFooter: { prev: 'Trang trước', next: 'Trang sau' },
    lastUpdated: { text: 'Sửa lần cuối' },
    darkModeSwitchLabel: 'Giao diện',
    sidebarMenuLabel: 'Mục lục',
    returnToTopLabel: 'Lên đầu trang',
  },
});
