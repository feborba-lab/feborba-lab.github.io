/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const BASE = '/bora/';

/** Gera o service worker depois do build, com a lista exata de arquivos para funcionar offline. */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'bora-service-worker',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const raiz = outDir;
      const arquivos: string[] = [];
      const andar = (dir: string) => {
        for (const nome of readdirSync(dir)) {
          const p = join(dir, nome);
          if (statSync(p).isDirectory()) andar(p);
          else arquivos.push(relative(raiz, p).split(sep).join('/'));
        }
      };
      andar(raiz);
      const lista = arquivos.filter((f) => f !== 'sw.js' && !f.endsWith('.map')).sort();
      const hash = createHash('sha256');
      for (const f of lista) { hash.update(f); hash.update(readFileSync(join(raiz, f))); }
      const versao = hash.digest('hex').slice(0, 12);
      const modelo = readFileSync(join(import.meta.dirname, 'src/sw-template.js'), 'utf8');
      const codigo = modelo
        .replace('__VERSAO__', versao)
        .replace('__BASE__', BASE)
        .replace('__ARQUIVOS__', JSON.stringify(lista.map((f) => (f === 'index.html' ? '' : f))));
      writeFileSync(join(raiz, 'sw.js'), codigo);
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), serviceWorker()],
  build: { target: 'es2022', sourcemap: true, outDir: '../dist/bora', emptyOutDir: true },
  server: { port: 5174 },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/global-setup.ts'],
    setupFiles: ['tests/setup.ts'],
  },
});
