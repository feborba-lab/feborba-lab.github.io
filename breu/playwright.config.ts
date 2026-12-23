import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:4175/',
    viewport: { width: 390, height: 780 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
    locale: 'pt-BR',
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: { command: 'npm run build && npm run preview', port: 4175, reuseExistingServer: false, timeout: 120_000 },
});
