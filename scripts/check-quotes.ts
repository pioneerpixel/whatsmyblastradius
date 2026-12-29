/**
 * npm run quotes -- --product github [--product aws] | --oldest 30 | --all [--browser]
 * Run apart from the build, so that a vendor's outage can't block a deploy.
 * Exit code 1 only if a quote isn't found.
 */
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { loadData } from "../lib/load.ts";
import { checkQuotes, chooseProducts, USER_AGENT, type Deps } from "./lib/check.ts";
import { refusalRules } from "./lib/refuse.ts";

const { values } = parseArgs({
  options: {
    product: { type: "string", multiple: true },
    oldest: { type: "string" },
    all: { type: "boolean" },
    browser: { type: "boolean" },
  },
});
const oldest = values.oldest === undefined ? undefined : Number(values.oldest);
if (oldest !== undefined && !(Number.isInteger(oldest) && oldest > 0)) throw new Error("--oldest needs a number");

const data = loadData(new URL("../data", import.meta.url));
const chosen = chooseProducts(data, { products: values.product, oldest, all: values.all });
if (!chosen.length) console.log("Nothing to check. Use --product <id>, --oldest <n> or --all.");

const refused = refusalRules(readFileSync(new URL("../SOURCES.md", import.meta.url), "utf8"));
const deps: Deps = { fetch: (url, init) => fetch(url, init), sleep, now: Date.now, refused };

let close = async () => {};
if (values.browser) {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  const context = await browser.newContext({ userAgent: USER_AGENT, extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" } });
  // Redirects and frames must not lead to a refused address either.
  await context.route("**/*", (route) => (refused(route.request().url()) ? route.abort() : route.continue()));
  deps.browser = async (url) => {
    const page = await context.newPage();
    try {
      const response = await page.goto(url, { waitUntil: "networkidle", timeout: 45_000 });
      if (!response?.ok()) throw new Error(`answered ${response?.status()}`);
      if (refused(page.url())) throw new Error("led to a refused address");
      return await page.content();
    } finally {
      await page.close();
    }
  };
  close = () => browser.close();
}

const results = await checkQuotes(data, chosen, deps);
await close();

for (const status of ["not-found", "not-fetched"] as const) {
  for (const r of results.filter((x) => x.status === status)) {
    console.log(`${status === "not-found" ? "NOT FOUND" : "COULD NOT FETCH"}  ${r.product}, ${r.item}: ${r.reason}\n  ${r.url}${r.quote ? `\n  "${r.quote}"` : `\n  (link only, under "${r.where ?? "?"}")`}`);
  }
}
const count = (status: string) => results.filter((r) => r.status === status).length;
console.log(`${chosen.length} products, ${results.length} quotes: ${count("found")} found, ${count("not-found")} not found, ${count("not-fetched")} couldn't be fetched.`);
if (count("not-found")) process.exitCode = 1;
