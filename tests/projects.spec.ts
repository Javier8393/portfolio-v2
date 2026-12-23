import { test, expect } from "@playwright/test";

import { projects } from "./catalog";

for (const project of projects) {
  test(`${project.title} muestra sus capturas y las acciones disponibles`, async ({ page }) => {
    await page.goto("/#" + project.slug);
    const name = project.tabLabel ?? project.title;
    const tab = page.getByRole("tab", { name, selected: true });
    const panel = page.getByRole("tabpanel", { name });
    await expect(tab).toBeVisible();
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("heading", { name: "Tecnologías" })).toBeVisible();
    if (await panel.locator(".visual").isVisible()) {
      const image = panel.locator(".visual img");
      await expect(image).toHaveCount(1);
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth > img.naturalHeight)).toBe(true);
    } else {
      await expect(panel.locator(".visual img")).toHaveCount(0);
      await expect(panel.locator(".open-gallery")).toHaveText(`Ver capturas (${project.count})`);
    }

    const repo = "https://github.com/Javier8393/" + project.repo;
    await expect(panel.getByRole("link", { name: /Código/ })).toHaveAttribute("href", repo);
    const website = panel.getByRole("link", { name: /Visitar web/ });
    if (project.live) await expect(website).toHaveAttribute("href", project.live);
    else await expect(website).toHaveCount(0);
    await expect(panel).not.toContainText(/no desplegada|código base|en revisión|repositorio público/i);
    await expect(panel.locator(".description")).not.toBeEmpty();
    await expect(panel.locator(".overview dt")).toHaveText(["El reto", "Mi aportación"]);
    for (const text of await panel.locator(".overview dd").all()) await expect(text).not.toBeEmpty();
    await expect(panel.locator(".stack")).not.toBeEmpty();
    await expect(panel.locator(".visual")).not.toHaveAttribute("href");
    await expect(panel.locator("video, [data-demo], [data-demo-health]")).toHaveCount(0);
  });

  test(`${project.title} muestra las tecnologías agrupadas sin salir de la portada`, async ({ page }) => {
    await page.goto("/#" + project.slug);
    const panel = page.locator("#proyectos").getByRole("tabpanel");
    const list = panel.locator(".technologies");
    await expect(list).toBeVisible();
    await expect(panel.locator("details, summary")).toHaveCount(0);
    const stack = await list.locator("dd").allTextContents();
    expect(stack.flatMap(group => group.split(", "))).toHaveLength(project.techCount);
    await page.evaluate(() => document.fonts.ready);
    const image = await panel.locator(".visual").boundingBox();
    const tech = (await panel.locator(".stack").boundingBox())!;
    if (image) {
      expect(tech.x).toBeGreaterThan(image.x + image.width);
      expect(tech.y).toBeLessThan(image.y);
      expect(tech.y + tech.height).toBeCloseTo(image.y + image.height, 0);
    } else {
      await expect(panel.locator(".open-gallery")).toBeVisible();
    }
    await expect(page).toHaveURL("/#" + project.slug);
  });

  test(`la antigua URL de ${project.title} selecciona su pestaña`, async ({ page }) => {
    await page.goto("/proyectos/" + project.slug);
    await expect(page).toHaveURL("/#" + project.slug);
    await expect(page.locator("#proyectos").getByRole("tabpanel")).toHaveAttribute("id", project.slug);
    await expect(page.locator("#proyectos").getByRole("tab", { selected: true })).toBeInViewport();
  });
}

test("las pestañas admiten flechas, Inicio y Fin sin perder el foco", async ({ page }) => {
  await page.goto("/#proyectos");
  await page.locator("#proyectos").getByRole("tab", { selected: true }).focus();
  for (const [key, index] of [["ArrowLeft", 2], ["ArrowRight", 0], ["End", 2], ["Home", 0], ["ArrowRight", 1]] as const) {
    await page.keyboard.press(key);
    const { title, tabLabel, slug } = projects[index];
    const name = tabLabel ?? title;
    await expect(page.getByRole("tab", { name, selected: true })).toBeFocused();
    await expect(page.getByRole("tabpanel", { name })).toBeVisible();
    await expect(page).toHaveURL("/#" + slug);
  }
  await page.keyboard.press("Tab");
  await expect(page.locator("#proyectos").getByRole("tabpanel").locator("[data-shot]:visible").first()).toBeFocused();
});

test("el cambio de proyecto respeta la preferencia de movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("tab", { name: "TFG DAW" }).click();
  await expect(page.getByRole("tabpanel", { name: "TFG DAW" })).toBeVisible();
  expect(await page.locator("#proyectos").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("sin JavaScript siguen disponibles los tres proyectos y sus tecnologías", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    for (const { title, slug } of projects) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
      const project = page.locator("#" + slug);
      await expect(project.locator(".overview")).toBeVisible();
      await expect(project.locator(".technologies")).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

test("la antigua ficha de Character Hub queda fuera del portfolio", async ({ page }) => {
  const response = await page.goto("/proyectos/character-hub");
  expect(response?.status()).toBe(404);
  await page.goto("/");
  await expect(page.locator("body")).not.toContainText("Character Hub");
});
