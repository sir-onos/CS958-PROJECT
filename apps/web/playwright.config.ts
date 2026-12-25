import { defineConfig, devices } from '@playwright/test';

// Ports of its own, so the tests never touch a demo that is already running.
const port = 3100;
export default defineConfig({
  testDir: 'e2e',
  // Every test uses the same mock API, so they take turns.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: process.env.CI ? 'retain-on-failure' : 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: /patient\.spec/ },
  ],
  webServer: {
    command: 'node scripts/dev.ts --built',
    url: `http://localhost:${port}`,
    env: { PORT: String(port), MOCK_API_PORT: '4110', MOCK_TODAY: '2027-01-07' },
    reuseExistingServer: false,
  },
});
