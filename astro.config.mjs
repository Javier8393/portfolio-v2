// @ts-check
import { defineConfig } from "astro/config";
import { site } from "./src/config/site.ts";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: site.url,
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self' https://formspree.io",
        "form-action 'self' https://formspree.io",
        "object-src 'none'",
        "base-uri 'self'",
      ],
    },
  },
  integrations: [sitemap({ filter: url => new URL(url).pathname === "/" })],
  trailingSlash: "never",
  build: { format: "file" },
});
