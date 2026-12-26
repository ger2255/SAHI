import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Lists the hashed assets in dist/sw.js so the service worker can cache them all on install. */
const precache = {
  name: 'precache-list',
  apply: 'build' as const,
  closeBundle() {
    const files = readdirSync('dist/assets').sort().map((f) => `./assets/${f}`);
    const hash = createHash('sha256');
    for (const f of ['./index.html', './ben-gurion-school-logo.webp', ...files]) hash.update(f).update(readFileSync(`dist/${f}`));
    const sw = readFileSync('dist/sw.js', 'utf8');
    const out = sw.replace("BUILD = 'dev'", `BUILD = '${hash.digest('hex').slice(0, 12)}'`).replace('BUILT_FILES = []', `BUILT_FILES = ${JSON.stringify(files)}`);
    if (out === sw) throw new Error('sw.js placeholders not found');
    writeFileSync('dist/sw.js', out);
  },
};

export default defineConfig({
  plugins: [react(), precache],
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/phaser')) return 'phaser';
          if (id.includes('node_modules/react')) return 'react';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts'],
  },
} as never);
