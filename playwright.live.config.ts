import { defineConfig, devices } from "@playwright/test";

// LIVE_BASE permite cambiar la dirección del portfolio local.
export default defineConfig({
  testDir: "./tests/live",
  reporter: [["list"]],
  timeout: 60_000,
  use: { baseURL: process.env.LIVE_BASE ?? "http://127.0.0.1:4321", channel: "chrome", acceptDownloads: true },
  projects: [
    { name: "escritorio", use: { viewport: { width: 1440, height: 900 } } },
    { name: "movil", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
});
