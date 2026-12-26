/** The built files: counts, sizes, titles, links, the sitemap. No browser needed. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { expect, test } from "@playwright/test";
import { data } from "./helpers.ts";

const DIST = "dist";
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = () => walk(DIST).map((f) => relative(DIST, f).replaceAll("\\", "/"));
const read = (file: string) => readFileSync(join(DIST, file), "utf8");
const pages = () => new Map(files().filter((f) => f.endsWith(".html")).map((f) => [`/${f.replace(/\.html$/, "")}`.replace(/^\/index$/, "/"), read(f)]));
const meta = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];

test("the number of files and the largest one", () => {
  expect(files().length).toBeLessThan(1000);
  for (const file of files()) expect(statSync(join(DIST, file)).size, file).toBeLessThan(25 * 1024 * 1024);
});

test("the two data files stay small, and their names follow their content", () => {
  const size = (file: string) => brotliCompressSync(read(file), { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  const found = files().filter((f) => f.startsWith("data/")).sort();
  expect(found).toEqual([expect.stringMatching(/^data\/reach\.[0-9a-f]{12}\.json$/), expect.stringMatching(/^data\/texts\.[0-9a-f]{12}\.json$/)]);
  expect(size(found[0]!)).toBeLessThanOrEqual(100_000);
  expect(size(found[1]!)).toBeLessThanOrEqual(800_000);
  for (const file of found) expect(pages().get("/check")).toContain(file);
});

test("a page for every covered product, with its own title, description and canonical address", () => {
  const all = pages();
  for (const p of data.products) expect([...all.keys()]).toContain(`/products/${p.id}`);
  const titles: string[] = [];
  const descriptions: string[] = [];
  for (const [path, html] of all) {
    expect(html, path).toContain('<html lang="en"');
    expect(html.match(/<h1[\s>]/g), path).toHaveLength(1);
    titles.push(meta(html, /<title>([^<]*)<\/title>/)!);
    descriptions.push(meta(html, /<meta name="description" content="([^"]*)"/)!);
    expect(titles.at(-1)!.length, path).toBeLessThanOrEqual(60);
    expect(descriptions.at(-1)!.length, path).toBeLessThanOrEqual(175);
    if (path !== "/404") expect(meta(html, /<link rel="canonical" href="([^"]*)"/), path).toBe(`http://localhost:4321${path}`);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(json!);
  }
  expect(new Set(titles).size).toBe(titles.length);
  expect(new Set(descriptions).size).toBe(descriptions.length);
});

test("/check has no inline script and no data: font", () => {
  const html = pages().get("/check")!;
  for (const [tag, attributes] of html.matchAll(/<script([^>]*)>/g)) expect(tag, tag).toMatch(/type="application\/ld\+json"| src="\//.test(attributes!) ? /./ : /never/);
  expect(html).not.toContain("<style");
  for (const file of files().filter((f) => f.endsWith(".css"))) expect(read(file)).not.toContain("url(data:");
});

test("every internal link and anchor resolves", () => {
  const all = pages();
  const assets = new Set(files().map((f) => `/${f}`));
  for (const [path, html] of all) {
    for (const [, href] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
      const [target, anchor] = href!.split("#") as [string, string?];
      const to = target || path;
      expect(all.has(to) || assets.has(to), `${path}: ${href}`).toBe(true);
      // A shared link into the checker is state, not an anchor.
      if (anchor && !anchor.startsWith("1.")) expect(all.get(to), `${path}: ${href}`).toContain(`id="${anchor}"`);
      expect(href, path).not.toContain("utm_");
    }
  }
});

test("the sitemap and robots.txt", () => {
  const all = pages();
  const entries = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)];
  const paths = entries.map(([, url]) => new URL(url!).pathname);
  expect(paths.sort()).toEqual([...all.keys()].filter((p) => p !== "/404").sort());
  expect(read("robots.txt")).toContain("Sitemap: http://localhost:4321/sitemap.xml");
});
