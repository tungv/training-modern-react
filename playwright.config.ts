import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

/**
 * Tests always run against a production build: that is the only place where
 * the static shell, streaming and Web Vitals behave like they do for users.
 * The test server uses its own SQLite file, wiped on every start.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "e2e",
      testIgnore: /vitals\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // Timing-sensitive: run on its own, one test at a time
      // (`npm run test:vitals`), so other tests do not skew the numbers.
      name: "vitals",
      testMatch: /vitals\.spec\.ts/,
      fullyParallel: false,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `rm -f .data/test.db* && npm run build && npm run start -- --port ${PORT}`,
    url: baseURL,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: {
      DATABASE_PATH: ".data/test.db",
      EXPOSE_TESTING_API: "1",
      NEXT_PUBLIC_SITE_URL: baseURL,
    },
  },
});
