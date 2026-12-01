import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Backend the dev server proxies `/api` to; override with DEV_UI_API_TARGET. */
const apiTarget = process.env.DEV_UI_API_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Dev-only tool served from localhost: one ~560 kB bundle is fine, no code splitting.
  build: { chunkSizeWarningLimit: 1000 },
  server: {
    port: 5173,
    proxy: {
      // Same origin for the browser; streaming responses pass through unbuffered.
      '/api': { target: apiTarget, changeOrigin: true },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Tests may run plain backend code (the mock Engine); these are the backend's
    // own path aliases (its tsconfig.json). The app bundle never needs them.
    alias: {
      '@backend': backend(''),
      '@contracts': backend('contracts'),
      '@shared': backend('shared'),
      '@platform': backend('platform'),
      '@modules': backend('modules'),
    },
  },
});

function backend(dir: string): string {
  return fileURLToPath(new URL(`../src/${dir}`, import.meta.url));
}
