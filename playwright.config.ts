import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: process.env.CI ? undefined : 2,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm dev --port 4173 --host 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    {
      name: 'android-phone',
      use: {
        viewport: { width: 844, height: 390 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'iphone-landscape',
      use: {
        viewport: { width: 852, height: 393 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'ipad-landscape',
      use: {
        viewport: { width: 1024, height: 768 },
        hasTouch: true,
      },
    },
  ],
});
