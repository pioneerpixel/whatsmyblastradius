import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || "http://localhost:4321",
  output: "static",
  trailingSlash: "never",
  // Writes check.html and products/<id>.html, which Cloudflare Pages serves without the extension.
  // Nothing is inlined: /check allows scripts and fonts from this site only, not inline or data: ones.
  build: { format: "file", inlineStylesheets: "never" },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
