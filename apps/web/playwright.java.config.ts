import type { PlaywrightTestConfig } from '@playwright/test';
import mock from './playwright.config';

/**
 * The same journeys, through the Java API and its database. Start that first, with DEMO_TODAY=2027-01-07:
 * see "Use the Java API" in README.md.
 */
process.env.E2E_API ??= 'http://127.0.0.1:8080';

const port = 3200;
// Spread, because defineConfig would add this web server to the mock's and start both.
const config: PlaywrightTestConfig = {
  ...mock,
  // Video is not built in the Java API yet.
  testIgnore: /video\.spec/,
  use: { ...mock.use, baseURL: `http://localhost:${port}` },
  webServer: {
    command: 'node scripts/dev.ts --built --java',
    url: `http://localhost:${port}`,
    env: { PORT: String(port), API_ORIGIN: process.env.E2E_API },
    reuseExistingServer: false,
  },
};
export default config;
