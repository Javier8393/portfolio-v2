import { expect, test } from "@playwright/test";

test("pestañas, tecnologías y contacto en móvil", async ({ page }) => {
  await page.route("https://formspree.io/**", route => route.fulfill({ json: {} }));
  await page.goto("/#proyectos");
  await page.getByRole("tab", { name: "Master Roll" }).click();
  const panel = page.getByRole("tabpanel");
  await expect(panel.locator(".visual img")).toHaveCount(0);
  await panel.locator(".open-gallery").click();
  const gallery = page.getByRole("dialog");
  await expect(gallery.locator(".stage img")).toBeVisible();
  await gallery.getByRole("button", { name: "Captura siguiente" }).click();
  await expect(gallery.locator(".count")).toHaveText("2 / 6");
  await gallery.getByRole("button", { name: "Cerrar galería" }).click();
  await expect(gallery).toBeHidden();
  await panel.locator(".technologies").scrollIntoViewIfNeeded();
  await expect(panel.locator(".technologies")).toBeInViewport();
  await expect(panel.locator(".technologies")).toContainText("Docker Compose");
  await page.getByRole("navigation").getByRole("link", { name: "Contacto" }).click();
  await page.locator("#nombre").fill("Prueba");
  await page.locator("#email").fill("test@example.org");
  await page.locator("#mensaje").fill("Prueba local");
  await page.locator("form button").click();
  await expect(page.getByRole("status")).toContainText("Mensaje enviado");
  await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
});
