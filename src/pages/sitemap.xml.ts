import type { APIRoute } from "astro";
import { data, newestRead, readDate } from "../lib/build.ts";

export const GET: APIRoute = ({ site }) => {
  const pages = [
    ...["/", "/check", "/products", "/about"].map((path) => [path, newestRead] as const),
    ...data.products.map((p) => [`/products/${p.id}`, readDate(p.id)] as const),
  ];
  const urls = pages.map(([path, modified]) => `<url><loc>${new URL(path, site).href}</loc><lastmod>${modified}</lastmod></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
