import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21aa"];

test("respeta el tema del sistema en la primera visita", async ({ browser }) => {
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
    await ctx.close();
  }
});

test("el botón cambia el tema, se recuerda al recargar y en otras páginas", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  const bg = () => html.evaluate((el) => getComputedStyle(el).backgroundColor);
  const darkBg = await bg();

  const toggle = page.getByRole("button", { name: "Tema claro" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await bg()).not.toBe(darkBg);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#fafbfc");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.goto("/ruta-inexistente");
  await expect(html).toHaveAttribute("data-theme", "light");
});

for (const path of ["/", "/#trayectoria", "/#master-roll"]) {
  test(`modo claro sin infracciones de accesibilidad: ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
}

test("el tema se puede cambiar desde cualquier sección sin perder su contenido", async ({ page }) => {
  await page.goto("/#contacto");
  await page.getByLabel("Nombre").fill("Javier");
  const toggle = page.getByRole("button", { name: "Tema claro" });
  const previous = await toggle.getAttribute("aria-pressed");
  await toggle.click();
  await expect(toggle).not.toHaveAttribute("aria-pressed", previous!);
  await expect(page.getByLabel("Nombre")).toHaveValue("Javier");
  await expect(page.locator("#contacto")).toBeVisible();
});
