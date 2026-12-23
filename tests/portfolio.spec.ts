import { networks, site } from "../src/config/site";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "./catalog";

const pages = ["/", ...projects.map(project => "/#" + project.slug)];

for (const path of pages) {
  test.describe(path, () => {
    test("carga sin errores de consola ni desbordamiento horizontal", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));

      await page.goto(path);
      await page.waitForLoadState("networkidle");

      expect(errors).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("sin infracciones de accesibilidad (axe, WCAG 2.1 AA)", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });

    test("con movimiento reducido el contenido es visible y estático", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("main")).toBeVisible();
      expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length)).toBe(0);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });

    test("todas las imágenes cargan", async ({ page }) => {
      await page.goto(path);
      for (const img of await page.locator("img").all()) {
        // Las imágenes ocultas a propósito (display: none en móvil) no se descargan.
        if (!(await img.evaluate((el) => el.getClientRects().length > 0))) continue;
        await img.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
    });
  });
}

test("los enlaces internos responden 200", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    hrefs.forEach((h) => seen.add(h.split("#")[0] || "/"));
  }
  for (const href of seen) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
});

test("metadatos para buscadores y redes", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(`${site.name} · ${site.role}`);
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toMatch(/desarrollador/i);
  for (const p of ["og:title", "og:description", "og:image", "og:url"]) {
    await expect(page.locator(`meta[property="${p}"]`)).toHaveCount(1);
  }
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("Person");
  expect(await page.locator("h1").count()).toBe(1);
});

test("la presentación muestra el nombre y enlaces directos de teléfono y correo", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".hero");
  await expect(hero).not.toContainText(/Buscando empleo|Pamplona, Navarra/);
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(site.name);
  const phone = hero.getByRole("link", { name: site.phone });
  const email = hero.getByRole("link", { name: site.email });
  await expect(phone).toBeVisible();
  await expect(phone).toHaveAttribute("href", "tel:+34" + site.phone.replaceAll(" ", ""));
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute("href", "mailto:" + site.email);
  for (const network of Object.values(networks)) {
    await expect(hero.getByRole("link", { name: network.label })).toHaveAttribute("href", network.href);
  }

  if (await hero.evaluate(el => getComputedStyle(el).position === "sticky")) {
    await page.evaluate(() => document.fonts.ready);
    const name = await hero.locator("h1").boundingBox();
    const portrait = await hero.locator(".portrait").boundingBox();
    expect(portrait!.x).toBeGreaterThan(name!.x + name!.width);
    expect(portrait!.y + portrait!.height).toBeCloseTo(name!.y + name!.height, 0);
  }
});

test("las secciones mantienen su altura y los bloques de texto quedan agrupados", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const sections = await page.locator("main > section").evaluateAll(panels => panels.map(panel => {
    const bounds = panel.getBoundingClientRect();
    const last = panel.querySelector(".links, .preferences, li:last-child p, .submit")!;
    return {
      height: bounds.height,
      bottom: bounds.bottom - last.getBoundingClientRect().bottom,
    };
  }));
  const viewport = page.viewportSize()!;
  const header = await page.locator("header").boundingBox();
  const cv = await page.locator(".hero [data-cv]").boundingBox();
  for (const section of sections) {
    expect(section.bottom).toBeGreaterThanOrEqual(24);
    if (viewport.width > 912) {
      expect(section.height).toBeCloseTo(viewport.height - header!.height, 0);
      expect(viewport.height - section.bottom).toBeCloseTo(cv!.y + cv!.height, 0);
    }
  }
  const separators = await page.locator(".details > hr").evaluateAll(lines =>
    lines.map(line => {
      const rect = line.getBoundingClientRect();
      const above = line.previousElementSibling!.getBoundingClientRect();
      const below = line.nextElementSibling!.getBoundingClientRect();
      return { height: rect.height, before: rect.top - above.bottom, after: below.top - rect.bottom };
    })
  );
  expect(separators).toHaveLength(2);
  for (const { height, before, after } of separators) {
    expect(height).toBe(1);
    expect(before + height + after).toBeGreaterThanOrEqual(20);
    expect(before).toBeCloseTo(after, 0);
  }
  expect(separators[0].before).toBeCloseTo(separators[1].before, 0);
  const paragraphs = await page.locator(".details p + p").evaluateAll(items =>
    items.map(p => ({
      gap: p.getBoundingClientRect().top - p.previousElementSibling!.getBoundingClientRect().bottom,
      margin: parseFloat(getComputedStyle(p).marginTop),
    }))
  );
  expect(paragraphs).toHaveLength(2);
  for (const { gap, margin } of paragraphs) expect(gap).toBeCloseTo(margin, 0);
  const gaps = await page.locator(".career li + li").evaluateAll(items =>
    items.map(item => item.getBoundingClientRect().top - item.previousElementSibling!.querySelector("p")!.getBoundingClientRect().bottom)
  );
  expect(gaps).toHaveLength(2);
  for (const gap of gaps) {
    expect(gap).toBeGreaterThanOrEqual(12);
    expect(gap).toBeLessThanOrEqual(44);
  }
});

test("perfil y trayectoria se consultan desde el mismo menú", async ({ page }) => {
  await page.goto("/#perfil");
  const profile = page.locator("#perfil");
  await expect(profile.getByRole("heading", { level: 3 })).toHaveText([
    "Tecnologías", "Cómo trabajo", "Qué busco",
  ]);
  await expect(profile.getByText("Navarra · Presencial · Híbrido · Remoto")).toBeVisible();
  await expect(profile).not.toContainText("Tracasa");
  const nav = page.getByRole("navigation");
  await expect(nav.getByRole("link")).toHaveText(["Proyectos", "Perfil", "Trayectoria", "Contacto"]);
  await nav.getByRole("link", { name: "Trayectoria" }).click();
  await expect(page).toHaveURL("/#trayectoria");
  const career = page.locator("#trayectoria");
  await expect(career.getByRole("heading", { level: 3 })).toHaveText([
    "Proyectos web para clientes", "Prácticas en Tracasa", "Técnico Superior en Desarrollo de Aplicaciones Web (DAW)",
  ]);
  await expect(career.getByRole("link", { name: "Ykram Studio" })).toHaveAttribute("href", "#ykram");
  await expect(career.getByRole("link", { name: "Sistema de Gestión de Transporte" })).toHaveAttribute("href", "#proyecto-daw");
  await expect(page.locator("#contacto .columns > p")).toHaveText("Puedes escribirme aquí o por LinkedIn ↗.");
});

test("el enlace anterior a trayectoria lleva a la nueva sección", async ({ page }) => {
  await page.goto("/trayectoria");
  await expect(page).toHaveURL("/#trayectoria");
  await expect(page.locator("#trayectoria h2")).toBeInViewport();
});

test("las secciones ocupan el espacio bajo el menú y se conserva el proyecto elegido", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator("header nav");
  const theme = page.locator("header [data-theme-toggle]");
  const current = nav.locator('[aria-current="location"]');
  await expect(page.locator("main > section:visible")).toHaveCount(4);
  await expect(current).toHaveAttribute("href", "#proyectos");
  await expect(page.locator("footer")).toHaveCount(0);
  await page.getByRole("tab", { name: "Master Roll" }).click();
  for (const id of ["perfil", "trayectoria", "contacto", "proyectos"]) {
    const link = nav.locator(`[href="#${id}"]`);
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
    const panel = await page.locator(`#${id}`).boundingBox();
    const bar = await page.locator("header").boundingBox();
    expect(bar!.y).toBeCloseTo(0);
    expect(Math.abs(panel!.y - bar!.height)).toBeLessThan(1);
    expect(panel!.y + panel!.height).toBeGreaterThanOrEqual(page.viewportSize()!.height - 1);
    await expect(nav).toBeInViewport({ ratio: 1 });
    await expect(theme).toBeInViewport({ ratio: 1 });
  }
  await expect(page.getByRole("tab", { name: "Master Roll" })).toHaveAttribute("aria-selected", "true");
  await page.goBack();
  await expect(current).toHaveAttribute("href", "#contacto");
  await page.goForward();
  await expect(current).toHaveAttribute("href", "#proyectos");
});

test("al avanzar desde proyectos no quedan títulos cortados", async ({ page }) => {
  await page.goto("/#proyectos");
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(page.viewportSize()!.width * .75, 200);
  for (const [index, id] of ["perfil", "trayectoria", "contacto"].entries()) {
    if (page.viewportSize()!.width > 912) {
      await page.mouse.wheel(0, 120);
    } else {
      // Cuando una sección es larga se puede recorrer antes de pasar a la siguiente.
      const previous = page.locator("main > section").nth(index);
      await previous.evaluate(el => el.scrollIntoView({ block: "end" }));
      await page.keyboard.press("PageDown");
    }
    await expect.poll(() => page.locator("#" + id).evaluate(section =>
      Math.abs(section.getBoundingClientRect().top - document.querySelector("header")!.getBoundingClientRect().bottom)
    )).toBeLessThan(1);
    await expect(page.locator("#" + id + " h2")).toBeInViewport({ ratio: 1 });
  }
});

test("el menú sigue el scroll y permite volver a proyectos desde contacto", async ({ page }) => {
  await page.goto("/#proyectos");
  const current = page.locator("nav [aria-current]");
  for (const id of ["perfil", "trayectoria", "contacto"]) {
    await page.locator(`#${id}`).evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - 100));
    await expect(current).toHaveAttribute("href", "#" + id);
    await expect(page.locator("header")).toBeInViewport({ ratio: 1 });
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("form button")).toBeInViewport({ ratio: 1 });
  await page.locator('nav [href="#proyectos"]').click();
  await expect(current).toHaveAttribute("href", "#proyectos");
  await expect(page.locator("#proyectos h2")).toBeInViewport({ ratio: 1 });
});

test("las fichas mantienen el tamaño y las alineaciones al cambiar de proyecto", async ({ page }) => {
  await page.goto("/#proyectos");
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const measurements = [];
  const buttons = page.getByRole("tablist", { name: "Seleccionar proyecto" }).getByRole("tab");
  await expect(buttons.first()).toBeVisible();
  for (const button of await buttons.all()) {
    const name = await button.innerText();
    await button.click();
    const tab = await button.boundingBox();
    const label = await button.locator("span").boundingBox();
    expect(label!.y).toBeGreaterThanOrEqual(tab!.y);
    expect(label!.y + label!.height).toBeLessThanOrEqual(tab!.y + tab!.height);
    await expect(page.getByRole("tabpanel")).toHaveCount(1);
    const card = page.getByRole("tabpanel", { name });
    measurements.push(await card.locator(".visual, .screen, .meta, .description, .overview, .stack, .stack h3, .links")
      .evaluateAll(elements => elements.map(el => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, height, width];
      })));
  }
  for (const measurement of measurements.slice(1)) expect(measurement).toEqual(measurements[0]);
});

test("desde trayectoria se abre el proyecto elegido en la portada", async ({ page }) => {
  await page.goto("/#trayectoria");
  for (const { slug, title } of projects.filter(p => p.slug !== "master-roll")) {
    await page.locator("#trayectoria").getByRole("link", { name: title }).click();
    await expect(page).toHaveURL("/#" + slug);
    await expect(page.getByRole("tabpanel")).toHaveAttribute("id", slug);
    await expect(page.locator("#proyectos h2")).toBeInViewport();
    await page.goBack();
    await expect(page.locator("#trayectoria h2")).toBeInViewport();
  }
});

test("el selector reúne todos los proyectos sin enlaces a fichas externas", async ({ page }) => {
  await page.goto("/");
  const cards = await page.locator(".project").evaluateAll(items => items.map(item => item.id));
  expect(cards).toEqual(projects.map(p => p.slug));
  await expect(page.locator('a[href^="/proyectos/"]')).toHaveCount(0);
});

test("las URL públicas coinciden con el sitemap y mantienen la CSP", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap-0.xml")).text();
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
  expect(urls).toEqual([new URL("/", site.url).href]);
  for (const url of urls) {
    const response = await page.goto(new URL(url).pathname);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", url);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
    const policy = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute("content");
    expect(policy).toContain("script-src 'self'");
    expect(policy).not.toContain("unsafe-inline");
    expect(await response!.text()).not.toMatch(/localhost|127\.0\.0\.1/);
  }
});

test("se puede recorrer con teclado: saltar al contenido", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

test("el formulario valida sin enviar nada", async ({ page }) => {
  let sent = false;
  await page.route("https://formspree.io/**", (route) => {
    sent = true;
    return route.fulfill({ status: 200, body: "{}" });
  });
  await page.goto("/#contacto");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("status")).toContainText("Revisa los campos");
  await expect(page.getByLabel("Nombre")).toBeFocused();
  expect(sent).toBe(false);
});

test("el formulario envía y confirma (Formspree simulado)", async ({ page }) => {
  // Se intercepta la petición: no llega ningún correo real.
  let body = "";
  await page.route("https://formspree.io/**", async (route) => {
    body = route.request().postData() ?? "";
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/#contacto");
  await page.getByLabel("Nombre").fill("Prueba");
  await page.getByLabel("Correo electrónico").fill("prueba@example.com");
  await page.getByLabel("Mensaje").fill("Mensaje de prueba automatizada.");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("status")).toContainText("Mensaje enviado");
  expect(body).toContain("Prueba");
  await expect(page.getByLabel("Nombre")).toHaveValue("");
});

test("objetivos táctiles de navegación de al menos 44 px", async ({ page }) => {
  await page.goto("/");
  const small = await page
    .locator("header a, header button, .actions a, .btn, [role=tab], [data-shot], .links a")
    .evaluateAll((els) =>
      els
        .filter((e) => (e as HTMLElement).offsetParent)
        .map(e => ({ name: e.textContent?.trim() || e.getAttribute("aria-label"), rect: e.getBoundingClientRect() }))
        .filter(({ rect }) => Math.min(rect.height, rect.width) < 43.5),
    );
  expect(small).toEqual([]);
});
