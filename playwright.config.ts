import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 240_000,
  expect: { timeout: 15_000 },
  retries: 1, // LLM replies vary between runs; one retry, matching the "2 of 3" rule in the test plan
  workers: 1, // one live conversation at a time: gentle on the agent and fewer timeouts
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
    // Model behaviour does not depend on the browser, so conversation tests run on Chromium only;
    // the page itself (layout, controls) is checked on every engine and on mobile.
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 900 } }, grep: /Home page/ },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 900 } }, grep: /Home page/ },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grep: /Home page/ },
  ],
});
