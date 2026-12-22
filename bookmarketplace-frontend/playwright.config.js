import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: [
    { command: "python e2e/server.py", url: "http://127.0.0.1:8184" },
    { command: "python e2e/server.py --legacy", url: "http://127.0.0.1:8185" },
  ],
  testDir: "./e2e",
  workers: 1,
  timeout: 120000,
  use: {
    baseURL: "http://127.0.0.1:8184",
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  },
});
