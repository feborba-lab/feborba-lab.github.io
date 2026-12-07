/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import { renderHeroDrawing } from './src/blueprint/render.ts';
import { renderSystems } from './src/sections/systems.ts';
import { renderTabs } from './src/sections/tabs.ts';
import { en } from './src/content/i18n.ts';

/**
 * Renders the English version of the dynamic parts into index.html at build
 * time, so crawlers, link previews and visitors without JavaScript get the
 * whole page. The client only re-renders when the language changes.
 */
function prerender(): Plugin {
  return {
    name: 'prerender-sections',
    transformIndexHtml(html) {
      return html
        .replace('<!--hero-drawing-->', renderHeroDrawing('en', en['hero.drawing.caption']))
        .replace('<!--systems-->', renderSystems('en'))
        .replace('<!--tabs-->', renderTabs('en', 'overview'))
        .replace('<!--revision-->', new Date().toISOString().slice(0, 10));
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [prerender()],
  build: { target: 'es2022', sourcemap: true },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
