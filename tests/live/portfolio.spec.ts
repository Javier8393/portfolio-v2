import { cv } from "../../src/config/site";
import { test, expect } from "@playwright/test";

test("Sistema de Gestión de Transporte enlaza su repositorio desde la ficha", async ({ page }) => {
  await page.goto("/#proyecto-daw");
  await expect(page.locator("#proyectos").getByRole("tabpanel").getByRole("link", { name: /Código/ })).toHaveAttribute("href", "https://github.com/Javier8393/ProyectoDAW");
});

test("el CV se descarga desde el portfolio arrancado", async ({ page }) => {
  await page.goto("/");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator(".hero [data-cv]").click()]);
  expect(download.suggestedFilename()).toBe(cv.filename);
});
