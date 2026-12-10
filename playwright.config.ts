import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  retries: 1, // LLM replies vary between runs; one retry, matching the "2 of 3" rule in the test plan
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    timezoneId: 'Asia/Karachi',
    locale: 'en-US',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 900 } } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grep: /Home page/ },
  ],
});
