import { defineConfig, devices } from '@playwright/test';

// On a Mac with Chrome installed, CHROME=1 uses it instead of downloading Chromium.
const channel = process.env.CHROME ? { channel: 'chrome' } : {};

export default defineConfig({
  testDir: 'test',
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4178' },
  webServer: { command: 'node test/serve.mjs', url: 'http://127.0.0.1:4178/', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...channel, viewport: { width: 1440, height: 900 } } },
    { name: 'android', use: { ...devices['Pixel 7'], ...channel } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } }
  ]
});
