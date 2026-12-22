import { defineConfig } from "@playwright/test";
const url = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";
const server = process.env.PLAYWRIGHT_SERVER === "production" ? "start" : "dev";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 2,
  timeout: 60000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: url,
    channel:
      process.env.PLAYWRIGHT_BROWSER ||
      (process.platform === "win32" ? "msedge" : undefined),
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run ${server} -- --port ${new URL(url).port}`,
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
