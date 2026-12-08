import { defineConfig } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 60_000,
  expect: { timeout: 12_000 },
  workers: 2,
  use: {
    baseURL, browserName: "chromium", channel: "chrome",
    launchOptions: { args: ["--no-proxy-server"] },
    trace: "retain-on-failure",
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3000",
    url: baseURL, reuseExistingServer: true, timeout: 90_000,
  },
});

