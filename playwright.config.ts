import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "test/browser",
  // One at a time: the speed test measures.
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4510", browserName: "chromium" },
  webServer: { command: "npx tsx test/helpers/serve.ts", url: "http://localhost:4510", timeout: 180_000, reuseExistingServer: false },
});
