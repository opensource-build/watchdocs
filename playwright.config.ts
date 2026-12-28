import { defineConfig } from "@playwright/test"
const port = Number(process.env.WATCHDOCS_TEST_PORT || 3360)
const baseURL = "http://127.0.0.1:" + port
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm start",
    env: { PORT: String(port), WATCHDOCS_HOST: "127.0.0.1" },
    url: baseURL,
    reuseExistingServer: !!process.env.WATCHDOCS_TEST_PORT,
  },
})
