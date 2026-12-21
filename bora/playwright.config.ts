import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4174/bora/', trace: 'off' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4174/bora/', reuseExistingServer: true },
  projects: [{ name: 'android', use: { ...devices['Pixel 7'] } }],
});
