import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5175 },
  build: { outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 100_000 },
  test: { include: ['tests/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
