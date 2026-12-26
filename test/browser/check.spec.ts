import { brotliCompressSync, constants } from "node:zlib";
import { expect, test } from "@playwright/test";
import { bannedWords, promises } from "../../lib/words.ts";
import codes from "../fixtures/codes.json" with { type: "json" };
import { PORTS } from "../helpers/serve.ts";
import { code, data, openEverything, pick, ready, stack } from "./helpers.ts";

test("search ranks and finds other names, and says when a product isn't listed", async ({ page }) => {
  await page.goto("/check");
  await ready(page);
  await expect(page.locator("#output")).toContainText("Pick at least one product");
  const first = page.locator("#search-results label").first();
  for (const [query, name] of [["gcp", "Google Cloud"], ["github", "GitHub"], ["windsurf", ""], ["gmail", "Google Workspace"], ["git hub", "GitHub"], ["digital-ocean", "DigitalOcean"]] as const) {
    await page.locator("#search").fill(query);
    if (name) await expect(first).toContainText(name);
    await expect(page.locator("#found")).toContainText("found");
  }
  await page.locator("#search").fill("zzzz no such thing");
  await expect(page.locator("#search-results")).toContainText("Nothing found. Try another spelling");
  await expect(page.getByRole("link", { name: "look through all products on GitHub" })).toHaveAttribute("href", /PRODUCTS\.md\?utm_source=whatsmyblastradius/);
  await page.locator("#covered-only").check();
  await page.locator("#search").fill("slack");
  await expect(page.locator("#search-results")).toContainText("No covered product matches");
  await expect(page.locator("#browse [data-group-count]").first()).toHaveText("1");
});

test("picking, the categories, removing and clearing", async ({ page }) => {
  await page.goto("/check");
  await ready(page);
  await page.locator("#browse summary").first().click();
  await page.locator("#browse .category summary").first().click();
  await page.locator("#browse .choices input").first().check();
  await pick(page, "GitHub");
  await expect(page.locator("#chosen-count")).toHaveText("2");
  expect(page.url()).toContain(`#1.${[code("google-workspace"), code("github")].sort().join("")}`);
  await expect(page).toHaveTitle("Check your products: what an attacker could reach");
  await page.getByRole("button", { name: "Remove GitHub" }).click();
  await expect(page.locator("#chosen-count")).toHaveText("1");
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.locator("#chosen-count")).toHaveText("0");
  expect(page.url()).not.toContain("#");
  expect(await page.locator("form, [name]:is(input, select, textarea, button, details)").count()).toBe(0);
});

test("the results come in the order of the specification", async ({ page }) => {
  await page.goto(stack("google-workspace", "github", "aws", "slack"));
  await ready(page);
  await expect(page.locator("#output")).toContainText("1 of your 4 products isn't covered, so this list is incomplete");
  await expect(page.locator("#output")).toContainText("After every change, your login still reaches 8 of 10 lines, 7 of them smaller.");
  await expect(page.locator("#output")).toContainText("If you connected them");
  await expect(page.locator("#output")).toContainText("Through Google Workspace, with");
  await expect(page.locator("#output h3")).toHaveText([/^Google Workspace/, /^GitHub/, /AWS/, "Making it harder to get in", "The ten changes that cut the most", "Checklist, by product", "Products that aren't covered"]);
  await expect(page.locator(".entries .thing")).toHaveText([/\(AWS\): Add multi-factor/, /^GitHub: Require two-factor/, /^Google Workspace: Require 2-Step/]);
  const address = page.url();
  await page.getByRole("button", { name: "Go to what to do first" }).click();
  await expect(page.locator("#entry")).toBeInViewport();
  expect(page.url(), "the picks stay in the address").toBe(address);
  await expect(page.locator(".ranking > li")).toHaveCount(10);
  await page.getByRole("button", { name: /^Show all \d+ changes/ }).click();
  expect(await page.locator(".ranking > li").count()).toBeGreaterThan(10);
});

test("closed lists are built when opened", async ({ page }) => {
  await page.goto(stack("google-workspace", "github", "aws", "azure", "entra"));
  await ready(page);
  await expect(page.locator(".way")).toHaveCount(0);
  const button = page.locator("#output h3 button").first();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".way").first()).toBeVisible();
});

test("old, unknown and broken shared links", async ({ page }) => {
  const [id, old] = Object.entries(codes as Record<string, string>)[0]!;
  await page.goto(`/check#1.${old}`);
  await ready(page);
  await expect(page.locator("#chosen-list")).toContainText(data.list.find((p) => p.id === id)!.name);
  await expect(page.locator("#link-problem")).toBeHidden();
  const open = async (hash: string) => {
    await page.evaluate((h) => (location.hash = h), hash);
    await expect(page.locator("#link-problem")).toBeVisible();
  };
  await open(`1.${code("github")}zz`);
  await expect(page.locator("#link-problem")).toContainText("1 code we don't know: zz");
  await expect(page.locator("#chosen-count")).toHaveText("1");
  await open(`1.${code("github")}0`);
  await expect(page.locator("#link-problem")).toContainText("cut off");
  await open(`9.${code("github")}`);
  await expect(page.locator("#link-problem")).toContainText("newer form");
  await expect(page.locator("#chosen-count")).toHaveText("1");
  await open("nonsense");
});

test("a link with every product opens", async ({ page }) => {
  await page.goto(stack(...data.list.map((p) => p.id)));
  await ready(page);
  await expect(page.locator("#chosen-count")).toHaveText(String(data.list.length));
  await expect(page.locator("#output")).toContainText(`aren't covered`);
});

test("copy and print contain everything", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const ids = ["google-workspace", "github", "aws", "azure", "slack"];
  await page.goto(stack(...ids));
  await ready(page);
  const chosen = data.products.filter((p) => ids.includes(p.id));
  const expected = [...chosen.flatMap((p) => [...p.info.things.map((t) => t.text), ...p.settings.map((s) => s.name)]), "Slack"];

  await page.getByRole("button", { name: "Copy as Markdown" }).click();
  await expect(page.locator(".tools [role=status]")).toHaveText("Copied as Markdown.");
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  for (const text of expected) expect(markdown).toContain(text.replace(/\s+/g, " "));

  await expect(page.locator(".card")).toHaveCount(0);
  await page.evaluate(() => (window.print = () => {}));
  await page.getByRole("button", { name: "Print" }).click();
  await page.emulateMedia({ media: "print" });
  const printed = (await page.locator("#output").innerText()).replace(/\s+/g, " ");
  for (const text of expected) expect(printed).toContain(text.replace(/\s+/g, " "));
  await expect(page.locator(".picker")).toBeHidden();
  await page.evaluate(() => void window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await expect(page.locator(".card").first()).toBeHidden();
  await page.getByRole("button", { name: "Copy link" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});

test("back and forward keep the picks", async ({ page }) => {
  await page.goto(stack("github"));
  await ready(page);
  await page.locator("#output h4 button").first().click();
  await page.getByRole("link", { name: /^Source and exact words/ }).first().click();
  await expect(page.locator("h1")).toHaveText(/^If GitHub .*is compromised$/);
  await page.goBack();
  await ready(page);
  await expect(page.locator("#chosen-count")).toHaveText("1");
  await page.goForward();
  await expect(page.locator("h1")).toHaveText(/^If GitHub .*is compromised$/);
});

test("every setting linked from the results exists on the product page", async ({ page, request }) => {
  await page.goto(stack(...data.products.map((p) => p.id)));
  await ready(page);
  await openEverything(page);
  const hrefs = await page.getByRole("link", { name: /^Source and exact words/ }).evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  expect(new Set(hrefs).size).toBe(data.products.reduce((n, p) => n + p.settings.length, 0));
  const pages = new Map<string, string>();
  for (const href of new Set(hrefs)) {
    const [path, id] = href.split("#") as [string, string];
    if (!pages.has(path)) pages.set(path, await (await request.get(path)).text());
    expect(pages.get(path), href).toContain(`id="${id}"`);
  }
});

test("the words that are never used", async ({ page }) => {
  await page.goto(stack(...data.products.map((p) => p.id), "slack"));
  await ready(page);
  await openEverything(page);
  let text = await page.locator("main").innerText();
  // What the site itself writes. Vendors' names for their features, such as "secure sign-in", are data.
  const theirs = data.products.flatMap((p) => [...p.settings.flatMap((s) => [s.name, s.recommended]), ...p.links.flatMap((l) => [l.before, l.after])]);
  for (const sentence of theirs) text = text.replaceAll(sentence, "");
  expect(bannedWords(text)).toEqual([]);
  expect(promises(text)).toEqual([]);
});

test("own links are tagged on click, and the tags are gone on arrival", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => r.isNavigationRequest() && seen.push(r.url()));
  await page.goto("/products/github");
  for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!))) expect(href).not.toContain("utm_");
  for (const href of await page.locator("a[href^='http']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!))) expect(href).toContain("utm_source=whatsmyblastradius");
  await page.getByRole("link", { name: /^Open GitHub .*in the checker$/ }).click();
  await ready(page);
  expect(seen.at(-1)).toContain("utm_source=whatsmyblastradius&utm_medium=referral&utm_campaign=product");
  expect(page.url()).not.toContain("utm_");
  expect(page.url()).toContain(`/check#1.${code("github")}`);
});

test("from search to results with the keyboard only", async ({ page }) => {
  await page.goto("/check");
  await ready(page);
  const tabTo = async (selector: string) => {
    for (let i = 0; i < 80; i++) {
      if (await page.evaluate((s) => document.activeElement?.matches(s), selector)) return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`Tab never reaches ${selector}`);
  };
  await tabTo("#search");
  await page.keyboard.type("github");
  await expect(page.locator("#search-results input").first()).toBeVisible();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(page.locator("#chosen-count")).toHaveText("1");
  await tabTo("#to-results");
  await page.keyboard.press("Enter");
  await expect(page.locator("#results-title")).toBeFocused();
  await tabTo("#output h4 button");
  await page.keyboard.press("Enter");
  await expect(page.locator(".card").first()).toBeVisible();
});

for (const width of [320, 390]) {
  test(`no sideways scrolling at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/check", stack(...data.products.map((p) => p.id), "slack"), "/products", "/products/github", "/products/aws", "/about", "/nothing"]) {
      await page.goto(path);
      if (path.includes("#1.")) {
        await ready(page);
        await openEverything(page);
        await page.locator("#chosen-toggle").click();
      }
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, path).toBeLessThanOrEqual(0);
    }
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a product page is complete, and /check says where to go", async ({ page }) => {
    const github = data.products.find((p) => p.id === "github")!;
    await page.goto("/products/github");
    for (const t of github.info.things) await expect(page.getByRole("heading", { name: t.text }).first()).toBeVisible();
    for (const s of github.settings) await expect(page.locator(`#${s.id}`)).toContainText(s.name);
    await expect(page.locator("blockquote").first()).toBeVisible();
    await expect(page.locator("#before-after ~ section .answer").first()).toContainText("After every change");
    await page.goto("/check");
    await expect(page.locator("noscript .notice p")).toContainText("The picker needs JavaScript");
    await expect(page.locator("noscript .notice p")).toBeVisible();
    await expect(page.locator("#app")).toBeHidden();
    await page.getByRole("link", { name: "list of all products" }).click();
    await expect(page.locator(".all li")).toHaveCount(data.list.length);
  });
});

// SPEC.md section 7: two seconds, at this slowdown, from the moment the files are there. Each time is the
// best of three tries, so that other programs on the machine don't count.
test("every made-up product is worked out and shown on a slow processor, and stays usable", async ({ page }) => {
  test.setTimeout(240_000);
  const LIMIT = 2000;
  const size = (text: string) => brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  const site = `http://localhost:${PORTS.synthetic}`;
  const texts = await (await page.request.get(`${site}/data/texts.any.json`)).text();
  expect(size(texts)).toBeLessThanOrEqual(800_000);
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  // Marks the first paint after the first results are in the page.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.querySelector("#output .part")) return;
      observer.disconnect();
      requestAnimationFrame(() => setTimeout(() => performance.mark("shown")));
    }).observe(document, { childList: true, subtree: true });
  });
  const best = async (what: string, once: () => Promise<number>) => {
    const times: number[] = [];
    while (times.length < 3 && !times.some((t) => t < LIMIT)) times.push(Math.round(await once()));
    console.log(`${what}: ${times.join(", ")} ms, processor slowed 4x`);
    expect(Math.min(...times), what).toBeLessThan(LIMIT);
  };
  /** The ranking and every product are drawn. */
  const finished = async (products: number) => {
    await expect(page.locator(".ranking > li")).toHaveCount(10, { timeout: 30_000 });
    await expect(page.locator("#output h3 button")).toHaveCount(products, { timeout: 30_000 });
  };

  const all = data.list.map((p) => p.id);
  await best("first load of 649 products", async () => {
    await page.goto("about:blank");
    await page.goto(`${site}${stack(...all)}`);
    await page.waitForFunction(() => performance.getEntriesByName("shown").length > 0, undefined, { timeout: 30_000 });
    return page.evaluate(() => {
      const file = performance.getEntriesByType("resource").find((e) => e.name.includes("/data/texts.")) as PerformanceResourceTiming;
      return performance.getEntriesByName("shown")[0]!.startTime - file.responseEnd;
    });
  });
  await finished(all.length);

  // On the loaded page: another stack, worked out again and shown.
  let without = 0;
  await best("648 products worked out again", async () => {
    const hash = stack(...all.filter((_, i) => i !== without)).split("#")[1]!;
    without++;
    const took = await page.evaluate(
      (to) =>
        new Promise<number>((done) => {
          const start = performance.now();
          addEventListener("hashchange", () => requestAnimationFrame(() => setTimeout(() => done(performance.now() - start))), { once: true });
          location.hash = to;
        }),
      hash,
    );
    await finished(all.length - 1);
    return took;
  });

  let list = 0;
  await best("opening the longest list", () =>
    page.evaluate(
      (at) =>
        new Promise<number>((done) => {
          const start = performance.now();
          document.querySelectorAll<HTMLButtonElement>("#output h3 button")[at]!.click();
          requestAnimationFrame(() => setTimeout(() => done(performance.now() - start)));
        }),
      list++,
    ),
  );
  await expect(page.locator(".way").first()).toBeVisible();
});
