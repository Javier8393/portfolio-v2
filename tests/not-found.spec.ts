import AxeBuilder from "@axe-core/playwright";
import { site } from "../src/config/site";
import { test, expect } from "@playwright/test";

for (const path of ["/ruta-inexistente", "/proyectos/proyecto-inexistente"]) {
  test(`404 en ${path} permite volver al porfolio`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page).toHaveTitle(/404 · Página no encontrada/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Página no encontrada");
    const home = page.getByRole("link", { name: "Volver al inicio" });
    const projects = page.getByRole("link", { name: "Ver proyectos" });
    await expect(home).toHaveAttribute("href", "/");
    await expect(projects).toHaveAttribute("href", "/#proyectos");
    const toggle = page.getByRole("button", { name: "Tema claro" });
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: site.name })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(toggle).toBeFocused();

    for (const theme of ["dark", "light"]) {
      if (theme === "light") await page.keyboard.press("Enter");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map(v => v.id)).toEqual([]);
    }

    await page.keyboard.press("Tab");
    await expect(home).toBeFocused();
    const nested = path.startsWith("/proyectos/");
    if (nested) {
      await page.keyboard.press("Tab");
      await expect(projects).toBeFocused();
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(nested ? "/#proyectos" : "/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    if (nested) await expect(page.getByRole("tablist", { name: "Seleccionar proyecto" })).toBeInViewport();
  });
}

test("el sitemap excluye la página de error", async ({ request }) => {
  const response = await request.get("/sitemap-0.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).toContain("<urlset");
  expect(xml).not.toMatch(/\/404(?:\.html)?\/?<\/loc>/);
});
