import { cv, site } from "../src/config/site";
import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { existsSync } from "node:fs";
import { createHash } from "node:crypto";

const SOURCE = fileURLToPath(new URL(`../public${cv.href}`, import.meta.url));
const approvedHash = "67eee429ee7ed2c466dc07adee9199ff91c5197faab9b6dd67bd8ea7015c7da5";
const gitPdf = "C:/Program Files/Git/mingw64/bin/pdftotext.exe";

// Requisito de las pruebas (README): poppler-utils. Si falta, la prueba falla
// en vez de saltarse en silencio la comprobación del texto del CV.
function pdfText(path: string): string {
  try {
    return execFileSync(process.platform === "win32" && existsSync(gitPdf) ? gitPdf : "pdftotext", ["-enc", "UTF-8", path, "-"], { encoding: "utf8" });
  } catch (e) {
    throw new Error(`No se pudo leer el texto del PDF con pdftotext (¿falta poppler-utils?): ${(e as Error).message}`);
  }
}

test("el botón de CV de la portada descarga un PDF válido", async ({ page }) => {
  await page.goto("/");
  const link = page.locator(".hero [data-cv]");
  await link.scrollIntoViewIfNeeded();
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  expect(await download.failure()).toBeNull();
  expect(download.suggestedFilename()).toBe(cv.filename);

  const path = await download.path();
  const bytes = readFileSync(path);
  expect(bytes.length).toBeGreaterThan(10_000);
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(bytes.subarray(-1024).toString("latin1")).toContain("%%EOF");
  expect(bytes.equals(readFileSync(SOURCE)), "coincide con el PDF publicado").toBe(true);

  expect(createHash("sha256").update(bytes).digest("hex")).toBe(approvedHash);
  const text = pdfText(path);
  expect(text).toContain(site.name);
  expect(text).toContain(site.email);
  expect(text).toContain(site.phone);
  expect(text).toContain("Tracasa Instrumental");
  expect(text).toContain("MedQara Consulting");
  // La extracción debe mantener cada categoría junto a sus tecnologías.
  expect(text).toMatch(/Frontend\s+·\s+React/);
  expect(text).toMatch(/Backend\s+·\s+Symfony/);
  expect(text).not.toMatch(/\[CONFIRM/i); // nunca marcas internas en el CV público
});

test("el CV se descarga con Master Roll seleccionado", async ({ page }) => {
  await page.goto("/#master-roll");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator(".hero [data-cv]").click()]);
  expect(readFileSync(await download.path()).subarray(0, 5).toString()).toBe("%PDF-");
});
