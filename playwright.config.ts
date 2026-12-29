import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = Number(process.env.PLAYWRIGHT_PORT || 3198);
const baseURL = `http://127.0.0.1:${port}`;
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
    env: {
      DATABASE_URL: process.env.VOHU_TEST_DATABASE_URL || "",
      BLOB_READ_WRITE_TOKEN: "",
      VOHU_DATA_DIR: join(tmpdir(), "vohu-e2e-" + randomUUID()),
      VOHU_ADMIN_PIN: "098765",
      VOHU_ADMIN_PASSWORD: randomUUID(),
    },
    command: `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ${port}`,
    url: baseURL + "/admin",
    reuseExistingServer: false,
  },
});
