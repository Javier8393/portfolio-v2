import { expect, test, type Page, type Locator } from "@playwright/test";

const endpoint = "https://formspree.io/**";

async function fill(page: Page) {
  await page.goto("/#contacto");
  await page.getByLabel("Nombre").fill("Prueba");
  await page.getByLabel("Correo electrónico").fill("test@example.org");
  await page.getByLabel("Mensaje").fill("Original");
}

async function unobscured(element: Locator) {
  await expect.poll(() => element.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const header = document.querySelector("header")!.getBoundingClientRect();
    return rect.top >= header.bottom - 1 && rect.bottom <= innerHeight + 1;
  })).toBe(true);
}

test("la respuesta no borra el borrador escrito durante el envío", async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    await waiting;
    await route.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await page.locator("form button").click();
  await expect(page.locator("form button")).toBeDisabled();
  await page.locator("#mensaje").fill("Segundo mensaje");
  release();
  await expect(page.getByRole("status")).toContainText("borrador");
  await expect(page.locator("#mensaje")).toHaveValue("Segundo mensaje");
});

test("rechaza los campos obligatorios con solo espacios", async ({ page }) => {
  let sent = false;
  await page.route(endpoint, route => { sent = true; return route.abort(); });
  await fill(page);
  await page.locator("#mensaje").fill("   ");
  await page.locator("form button").click();
  await expect(page.locator("#mensaje")).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Revisa");
  expect(sent).toBe(false);
});

test("sin JavaScript el navegador impide el envío vacío", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    let sent = false;
    await page.route(endpoint, route => { sent = true; return route.abort(); });
    await page.goto("/#contacto");
    await page.locator("form button").click();
    await expect(page.locator("#nombre")).toBeFocused();
    expect(sent).toBe(false);
  } finally {
    await page.close();
  }
});

test("el foco y el resultado siguen visibles en pantallas bajas", async ({ page }, info) => {
  const sizes: Record<string, [number, number]> = {
    movil: [320, 568], tablet: [360, 640], portatil: [568, 320], escritorio: [412, 823],
  };
  const [width, height] = sizes[info.project.name] ?? [360, 640];
  await page.setViewportSize({ width, height });
  let status = 503;
  await page.route(endpoint, route => route.fulfill({ status, json: {} }));
  await fill(page);
  await page.locator("#empresa").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#mensaje")).toBeFocused();
  await unobscured(page.locator("#mensaje"));
  const result = page.getByRole("status");
  await page.locator("form button").click();
  await expect(result).toContainText("No se ha podido");
  await unobscured(result);
  await expect(page.locator("#mensaje")).toHaveValue("Original");
  status = 200;
  await page.locator("form button").click();
  await expect(result).toContainText("Mensaje enviado");
  await unobscured(result);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
