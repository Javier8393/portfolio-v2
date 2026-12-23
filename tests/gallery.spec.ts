import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "./catalog";

for (const project of projects) {
  test(`galería de ${project.title} y retorno a la pestaña`, async ({ page }) => {
    await page.goto("/#" + project.slug);
    const panel = page.locator("#proyectos").getByRole("tabpanel");
    const open = panel.locator("[data-shot]:visible");
    const compact = await panel.locator(".open-gallery").isVisible();
    await open.click();
    const viewer = page.getByRole("dialog", { name: project.title });
    await expect(viewer).toBeVisible();
    const image = viewer.locator(".stage img");
    const seen = new Set<string>();
    for (let i = 0; i < project.count; i++) {
      await expect(viewer.locator(".count")).toHaveText(`${i + 1} / ${project.count}`);
      await expect(image).toBeVisible();
      const portrait = await image.evaluate((img: HTMLImageElement) => img.naturalHeight > img.naturalWidth);
      expect(portrait).toBe(compact ? i < 2 : i >= 4);
      seen.add((await image.getAttribute("src"))!);
      await expect(viewer.locator(".caption")).not.toBeEmpty();
      await page.keyboard.press("ArrowRight");
    }
    expect(seen.size).toBe(project.count);
    await expect(viewer.locator(".count")).toHaveText("1 / " + project.count);
    await viewer.locator(".prev").click();
    await expect(viewer.locator(".dots button").last()).toHaveAttribute("aria-current", "true");
    await viewer.locator(".dots button").first().click();
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page).toHaveURL("/#" + project.slug);
  });
}

test("zoom, navegación y accesibilidad del visor", async ({ page }) => {
  await page.goto("/#ykram");
  await page.locator("#proyectos").getByRole("tabpanel").locator("[data-shot]:visible").first().click();
  const viewer = page.getByRole("dialog");
  const image = viewer.locator(".stage img");
  await expect(image).toBeVisible();
  const width = (await image.boundingBox())!.width;
  await image.click();
  await expect.poll(async () => (await image.boundingBox())!.width).toBeGreaterThan(width * 1.9);
  await viewer.locator(".zoom").click();
  expect((await image.boundingBox())!.width).toBeCloseTo(width);
  await page.keyboard.press("+");
  await expect(viewer.locator(".zoom")).toHaveAttribute("aria-pressed", "true");
  await viewer.locator(".next").click();
  await expect(viewer.locator(".zoom")).toHaveAttribute("aria-pressed", "false");
  await expect(image).toBeVisible();
  const results = await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations.map(v => v.id)).toEqual([]);
  await page.mouse.click(2, 2);
  await expect(viewer).toBeHidden();
});

test.describe("teléfono", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  for (const saveData of [true, false]) {
    test(`sin capturas antes de abrir y precarga limitada con ahorro de datos ${saveData}`, async ({ page }) => {
      await page.addInitScript(value => {
        Object.defineProperty(navigator, "connection", { value: { saveData: value } });
      }, saveData);
      const urls = new Set<string>();
      page.on("request", r => {
        if (r.resourceType() === "image" && /\/(ykram|mr|daw)_/.test(r.url())) urls.add(r.url());
      });
      await page.goto("/#proyectos");
      for (const { title, tabLabel } of projects) {
        await page.getByRole("tab", { name: tabLabel ?? title }).click();
      }
      await page.setViewportSize({ width: 844, height: 390 });
      await expect(page.locator("#proyecto-daw .open-gallery")).toBeVisible();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForLoadState("networkidle");
      expect([...urls]).toEqual([]);
      await page.getByRole("tab", { name: "Ykram Studio" }).click();
      await page.locator("#ykram .open-gallery").click();
      await expect(page.locator(".stage img")).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect(urls.size).toBe(saveData ? 1 : 3);
      expect([...urls][0]).toContain("ykram_movil");
    });
  }

  test("deslizar, ampliar con dos dedos y mover la captura ampliada", async ({ page }) => {
    await page.goto("/#master-roll");
    await page.locator("#master-roll .open-gallery").click();
    const image = page.locator(".stage img");
    await expect(image).toBeVisible();
    const client = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...xs: number[]) =>
      client.send("Input.dispatchTouchEvent", { type, touchPoints: xs.map((x, id) => ({ id, x, y: 380 })) });
    await touch("touchStart", 285);
    await touch("touchMove", 100);
    await touch("touchEnd");
    await expect(page.locator(".gallery .count")).toHaveText("2 / 6");
    await expect(image).toBeVisible();
    const original = (await image.boundingBox())!;
    await touch("touchStart", 145, 245);
    await touch("touchMove", 75, 315);
    await touch("touchEnd");
    await expect.poll(async () => (await image.boundingBox())!.width).toBeGreaterThan(original.width * 2);
    const zoomed = (await image.boundingBox())!;
    await touch("touchStart", 230);
    await touch("touchMove", 140);
    await touch("touchEnd");
    expect((await image.boundingBox())!.x).toBeLessThan(zoomed.x);
    await expect(page.locator(".gallery .count")).toHaveText("2 / 6");
  });
});
