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
    const last = panel.querySelector(".project:not([inert]) .links, .career, .submit")!;
    return {
      height: bounds.height,
      bottom: bounds.bottom - last.getBoundingClientRect().bottom,
    };
  }));
  const viewport = page.viewportSize()!;
  const header = await page.locator("header").boundingBox();
  const cv = await page.locator(".hero [data-cv]").boundingBox();
  for (const section of sections) {
    expect(section.height).toBeGreaterThanOrEqual(viewport.height - header!.height - 1);
    expect(section.bottom).toBeGreaterThanOrEqual(24);
    if (viewport.width > 912) {
      expect(section.height).toBeCloseTo(viewport.height - header!.height, 0);
      expect(viewport.height - section.bottom).toBeCloseTo(cv!.y + cv!.height, 0);
    }
  }
  const history = page.locator("#perfil .history");
  const tools = page.locator("#perfil .tools");
  const textBox = (await history.boundingBox())!;
  const toolsBox = (await tools.boundingBox())!;
  if (viewport.width >= 736) {
    expect(textBox.x + textBox.width).toBeLessThan(toolsBox.x);
    expect(textBox.y).toBeCloseTo(toolsBox.y, 0);
    expect(textBox.height).toBeCloseTo(toolsBox.height, 0);
  } else {
    await expect(history).toBeVisible();
    await expect(tools).toBeHidden();
  }
  const gap = await history.locator("ol li + li").evaluate(item =>
    item.getBoundingClientRect().top - item.previousElementSibling!.querySelector("p")!.getBoundingClientRect().bottom
  );
  expect(gap).toBeGreaterThanOrEqual(12);
  expect(gap).toBeLessThanOrEqual(44);
});

test("Perfil reúne la trayectoria y las tecnologías", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation");
  const stacked = page.viewportSize()!.width <= 912;
  const labels = ["Proyectos", "Perfil", "Contacto"];
  await expect(nav.getByRole("link")).toHaveText(stacked ? ["Inicio", ...labels] : labels);
  await nav.getByRole("link", { name: "Perfil" }).click();
  await expect(page).toHaveURL("/#perfil");
  const career = page.locator("#perfil");
  const compact = page.viewportSize()!.width < 736;
  await expect(career.getByRole("heading", { level: 3 })).toHaveText(compact ? ["Trayectoria"] : ["Trayectoria", "Tecnologías"]);
  await expect(career.getByRole("heading", { level: 4 })).toHaveText([
    "Proyectos web para clientes", "Técnico Superior en Desarrollo de Aplicaciones Web (DAW)",
  ]);
  await expect(career).not.toContainText(/Cómo trabajo|Qué busco|Presencial · Híbrido/);
  if (compact) await career.getByRole("tab", { name: "Tecnologías" }).click();
  const tech = career.getByRole("list", { name: "Tecnologías" });
  await expect(tech.getByRole("listitem")).toHaveText([
    "TypeScript", "JavaScript", "React", "Astro", "Next.js", "PHP", "Symfony", "Python",
    "Django REST", "SQL", "PostgreSQL", "SQLite", "Git", "Docker", "Playwright",
  ]);
  await expect(tech.locator("img")).toHaveCount(15);
  if (compact) await career.getByRole("tab", { name: "Trayectoria" }).click();
  const training = career.getByRole("listitem").filter({ hasText: "Técnico Superior" });
  await expect(training.getByRole("heading", { level: 5 })).toHaveText("Prácticas en Tracasa Instrumental");
  await expect(training).toContainText("metodologías ágiles");
  await expect(training).toContainText("AngularJS");
  await expect(training).toContainText("SQL");
  await expect(career).toContainText("para el ilustrador Ykram Studio");
  await expect(career.getByRole("link", { name: /MedQara Consulting/ })).toHaveAttribute("href", "https://www.medqaraconsulting.com/");
  await expect(career.getByRole("link", { name: "Ykram Studio ↗" })).toHaveAttribute("href", "https://ykramstudio.com");
  await expect(career.getByRole("link", { name: "Sistema de Gestión de Transporte" })).toHaveAttribute("href", "#proyecto-daw");
  await expect(page.locator("#contacto .columns > p")).toHaveText("Puedes escribirme aquí o por LinkedIn ↗.");
});

test("en móvil se puede leer y alternar Perfil sin saltos ni desbordamientos", async ({ page }, info) => {
  const sizes: Record<string, [number, number]> = {
    movil: [375, 667], tablet: [412, 915], portatil: [440, 956], escritorio: [320, 568],
  };
  const [width, height] = sizes[info.project.name];
  await page.setViewportSize({ width, height });
  await page.goto("/#proyectos");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.locator("html").evaluate(el => getComputedStyle(el).scrollSnapType)).toBe("none");
  const project = page.locator("#proyectos");
  for (const tab of await project.getByRole("tab").all()) {
    await tab.click();
    const panel = (await project.boundingBox())!;
    const actions = (await project.getByRole("tabpanel").locator(".links").boundingBox())!;
    expect(panel.y + panel.height).toBeGreaterThanOrEqual(height - 1);
    expect(panel.y + panel.height - actions.y - actions.height).toBeCloseTo(height * .05, 0);
    await expect(page.locator("#perfil h2")).not.toBeInViewport();
  }
  const profile = page.locator("#perfil");
  await page.locator('nav [href="#perfil"]').click();
  const tabs = profile.getByRole("tab");
  await expect(tabs).toHaveText(["Trayectoria", "Tecnologías"]);
  const y = (await tabs.first().boundingBox())!.y;
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await expect(profile.locator(".history")).toBeHidden();
  expect((await tabs.first().boundingBox())!.y).toBeCloseTo(y);
  const icons = profile.locator(".tools li");
  const grid = await icons.evaluateAll(items => items.map(item => item.getBoundingClientRect()));
  expect(new Set(grid.map(box => box.x)).size).toBe(3);
  expect(new Set(grid.map(box => box.y)).size).toBe(5);
  await expect(page.locator("#contacto h2")).not.toBeInViewport();
  expect((await profile.boundingBox())!.height).toBeGreaterThanOrEqual(height - 64);
  if (height >= 667) await expect(icons.last()).toBeInViewport({ ratio: 1 });
  await expect.poll(() => icons.evaluateAll(items =>
    items.every(item => item.querySelector("img")!.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  await page.keyboard.press("Home");
  await expect(profile.locator(".history")).toBeVisible();
  await page.locator('nav [href="#contacto"]').click();
  if (height >= 667) await expect(page.locator(".submit button")).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(tabs).toHaveCount(0);
  await expect(profile.locator(".history")).toBeVisible();
  await expect(profile.locator(".tools")).toBeVisible();
});

test("Inicio vuelve a la presentación en móvil", async ({ page }) => {
  await page.goto("/#contacto");
  const home = page.getByRole("navigation").getByRole("link", { name: "Inicio" });
  if (page.viewportSize()!.width > 912) {
    await expect(home).toBeHidden();
    return;
  }
  await home.click();
  await expect(page).toHaveURL("/#inicio");
  await expect(page.locator("h1")).toBeInViewport({ ratio: 1 });
  await expect(home).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(page.locator("#contacto h2")).toBeInViewport();
});

test("los enlaces anteriores a trayectoria llevan a Perfil", async ({ page }) => {
  for (const path of ["/trayectoria", "/#trayectoria"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/#perfil");
    await expect(page.locator("#perfil .story")).toBeInViewport();
  }
});

test("las secciones ocupan el espacio bajo el menú y se conserva el proyecto elegido", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator("header nav");
  const theme = page.locator("header [data-theme-toggle]");
  const current = nav.locator('[aria-current="location"]');
  await expect(page.locator("main > section:visible")).toHaveCount(3);
  await expect(current).toHaveAttribute("href", page.viewportSize()!.width <= 912 ? "#inicio" : "#proyectos");
  await expect(page.locator("footer")).toHaveCount(0);
  await page.getByRole("tab", { name: "Master Roll" }).click();
  for (const id of ["perfil", "contacto", "proyectos"]) {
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

test("el indicador sigue al enlace activo y los títulos se conservan para lectores de pantalla", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const nav = page.getByRole("navigation");
  const links = nav.getByRole("link");
  const positions = () => links.evaluateAll(items => items.map(item => item.getBoundingClientRect().left));
  const initial = await positions();
  const desktop = page.viewportSize()!.width > 912;
  for (const link of await links.all()) {
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect.poll(() => nav.evaluate(menu => {
      const active = menu.querySelector("[aria-current]")!.getBoundingClientRect();
      const line = menu.querySelector(".indicator")!.getBoundingClientRect();
      return Math.max(Math.abs(line.left - active.left), Math.abs(line.right - active.right));
    })).toBeLessThan(1);
    expect(await positions()).toEqual(initial);
    if (await link.getAttribute("href") === "#inicio") continue;
    const heading = page.getByRole("heading", { name: await link.innerText(), level: 2 });
    await expect(heading).toHaveCount(1);
    expect(await heading.evaluate(el => el.getBoundingClientRect().height > 1)).toBe(!desktop);
  }
});

test("al avanzar desde proyectos no queda cortado el inicio de la sección", async ({ page }) => {
  await page.goto("/#proyectos");
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(page.viewportSize()!.width * .75, 200);
  for (const id of ["perfil", "contacto"]) {
    if (page.viewportSize()!.width > 912) {
      await page.mouse.wheel(0, 120);
    } else {
      await page.locator(`nav a[href="#${id}"]`).click();
    }
    await expect.poll(() => page.locator("#" + id).evaluate(section =>
      Math.abs(section.getBoundingClientRect().top - document.querySelector("header")!.getBoundingClientRect().bottom)
    )).toBeLessThan(1);
    const first = id === "perfil" ? ".story p:first-child" : ".columns > p";
    await expect(page.locator(`#${id} ${first}`)).toBeInViewport({ ratio: 1 });
  }
});

test("el menú sigue el scroll y permite volver a proyectos desde contacto", async ({ page }) => {
  await page.goto("/#proyectos");
  const current = page.locator("nav [aria-current]");
  for (const id of ["perfil", "contacto"]) {
    await page.locator(`#${id}`).evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - 100));
    await expect(current).toHaveAttribute("href", "#" + id);
    await expect(page.locator("header")).toBeInViewport({ ratio: 1 });
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("form button")).toBeInViewport({ ratio: 1 });
  await page.locator('nav [href="#proyectos"]').click();
  await expect(current).toHaveAttribute("href", "#proyectos");
  await expect(page.getByRole("tablist", { name: "Seleccionar proyecto" })).toBeInViewport({ ratio: 1 });
});

test("las fichas comparten filas en escritorio y ajustan la altura al texto en móvil", async ({ page }) => {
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
    await expect(page.locator("#proyectos").getByRole("tabpanel")).toHaveCount(1);
    const card = page.getByRole("tabpanel", { name });
    if (page.viewportSize()!.width < 736) {
      const gap = await card.evaluate(panel => {
        const bounds = (selector: string) => panel.querySelector(selector)!.getBoundingClientRect();
        return [
          bounds(".overview div + div dt").top - bounds(".overview dd").bottom,
          bounds(".stack h3").top - bounds(".overview div + div dd").bottom,
        ];
      });
      expect(gap).toEqual([12, 16]);
      continue;
    }
    measurements.push(await card.locator(".visual, .screen, .meta, .description, .overview, .stack, .stack h3, .links")
      .evaluateAll(elements => elements.map(el => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, height, width];
      })));
  }
  for (const measurement of measurements.slice(1)) expect(measurement).toEqual(measurements[0]);
});

test("desde Perfil se abre la ficha del proyecto de DAW en la portada", async ({ page }) => {
  await page.goto("/#perfil");
  await page.locator("#perfil").getByRole("link", { name: "Sistema de Gestión de Transporte" }).click();
  await expect(page).toHaveURL("/#proyecto-daw");
  await expect(page.locator("#proyectos").getByRole("tabpanel")).toHaveAttribute("id", "proyecto-daw");
  await expect(page.locator("#proyectos").getByRole("tab", { selected: true })).toBeInViewport();
  await page.goBack();
  await expect(page.locator("#perfil .story")).toBeInViewport();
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
    .locator("header a:visible, header button, .actions a, .btn, [role=tab], [data-shot], .links a")
    .evaluateAll((els) =>
      els
        .filter((e) => (e as HTMLElement).offsetParent)
        .map(e => ({ name: e.textContent?.trim() || e.getAttribute("aria-label"), rect: e.getBoundingClientRect() }))
        .filter(({ rect }) => Math.min(rect.height, rect.width) < 43.5),
    );
  expect(small).toEqual([]);
});
