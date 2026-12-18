import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3198";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  use: {
    baseURL,
    channel: "chrome",
    viewport: { width: 390, height: 844 },
    locale: "fa-IR",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3198",
    url: baseURL,
    reuseExistingServer: false,
  },
});
