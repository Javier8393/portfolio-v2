import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? "4391";
const base = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  testIgnore: ["**/live/**", "**/browsers/**"],
  // axe sobre páginas con animaciones y cuatro dispositivos en paralelo puede pasar de 30 s.
  timeout: 60_000,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: { baseURL: base, channel: "chrome", acceptDownloads: true },
  webServer: {
    command: `npm run build:test && npx astro preview --outDir dist-test --host 127.0.0.1 --port ${port}`,
    url: base,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 } } },
    { name: "portatil", use: { viewport: { width: 1366, height: 768 } } },
    { name: "escritorio", use: { viewport: { width: 1920, height: 1080 } } },
  ],
});
