/**
 * Architecture referee of the dev UI (pnpm test:architecture), same idea as the
 * backend's .dependency-cruiser.cjs. Layers, outer to inner:
 *
 *   app/  →  pages/  →  features/<x>/  →  shared/
 *
 *  1. shared/ knows no feature, page or app code.
 *  2. A feature uses another feature only through its index.ts (public API).
 *  3. Features never import pages or app; pages never import app.
 *  4. Only shared/api/contract.ts reaches the backend source (../src), type-only.
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'shared-is-the-bottom-layer',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/(features|pages|app)/' },
    },
    {
      name: 'no-cross-feature-internals',
      comment:
        'Another feature may only be used through features/<x>/index.ts.',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/' },
      to: {
        path: '^src/features/([^/]+)/',
        pathNot: ['^src/features/$1/', '^src/features/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'pages-use-feature-public-api',
      severity: 'error',
      from: { path: '^src/(pages|app)/' },
      to: {
        path: '^src/features/[^/]+/',
        pathNot: '^src/features/[^/]+/index\\.ts$',
      },
    },
    {
      name: 'features-do-not-know-pages-or-app',
      severity: 'error',
      from: { path: '^src/features/' },
      to: { path: '^src/(pages|app)/' },
    },
    {
      name: 'pages-do-not-know-app',
      severity: 'error',
      from: { path: '^src/pages/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'backend-only-through-contract',
      comment: 'Only shared/api/contract.ts may import the backend source.',
      severity: 'error',
      from: { path: '^src/', pathNot: '^src/shared/api/contract\\.ts$' },
      to: { path: '^\\.\\./src/' },
    },
    {
      name: 'contract-is-type-only',
      comment:
        'contract.ts re-exports types only, so no backend code is bundled.',
      severity: 'error',
      from: { path: '^src/shared/api/contract\\.ts$' },
      to: { path: '^\\.\\./src/', dependencyTypesNot: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: { path: ['node_modules', '^\\.\\./src/'] },
    exclude: { path: '\\.test\\.ts$' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.js', '.d.ts'],
    },
  },
};
