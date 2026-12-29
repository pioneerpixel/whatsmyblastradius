import { brotliCompressSync, constants } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import { analyze } from "../../lib/engine.ts";
import { firstSteps } from "../../lib/first.ts";
import { buildModel } from "../../lib/model.ts";
import { bannedWords, promises, shortName } from "../../lib/words.ts";
import codes from "../fixtures/codes.json" with { type: "json" };
import { PORTS } from "../helpers/serve.ts";
import { code, covered, data, openEverything, pick, ready, stack, tile } from "./helpers.ts";

const phone = { width: 390, height: 700 };
const CUT = "Can cut off access";
const checked = (page: Page) => page.locator("#tiles input:checked");

test("search ranks and finds other names, and says when nothing matches", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(page.locator("#output")).toContainText("Tap a product to start.");
  const first = page.locator("#tiles label").first();
  for (const [query, name] of [["gcp", "Google Cloud"], ["github", "GitHub"], ["windsurf", ""], ["gmail", "Google Workspace"], ["git hub", "GitHub"], ["digital-ocean", "DigitalOcean"]] as const) {
    await page.locator("#search").fill(query);
    if (name) await expect(first).toContainText(name);
    await expect(page.locator("#found")).toHaveText(name ? / found$/ : "No product here matches that.");
  }
  await page.locator("#search").fill("gmail");
  await expect(first).toContainText("Gmail");
  await page.locator("#search").fill("zzzz no such thing");
  await expect(page.locator("#found")).toHaveText("No product here matches that.");
  await expect(page.locator("#tiles label")).toHaveCount(0);
  await page.locator("#search").fill("");
  await expect(page.locator("#tiles label")).toHaveCount(covered.length);
});

test("picking and removing, with a message for screen readers", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await tile(page, "Google Workspace").check();
  await pick(page, "GitHub");
  await expect(page.locator("#said")).toHaveText("2 picked. The results are updated.");
  expect(page.url()).toContain(`#1.${[code("google-workspace"), code("github")].sort().join("")}`);
  await expect(page).toHaveTitle("What's my blast radius: what one stolen login reaches");
  await tile(page, "GitHub").uncheck();
  await expect(page.locator("#said")).toHaveText("1 picked. The results are updated.");
  await page.getByRole("button", { name: "Remove all" }).click();
  await expect(page.locator("#said")).toHaveText("0 picked. The results are updated.");
  await expect(page.locator("#search")).toBeFocused();
  await page.locator("#search").fill("");
  await expect(checked(page)).toHaveCount(0);
  expect(page.url()).not.toContain("#");
  expect(await page.locator("form, [name]:is(input, select, textarea, button, details)").count()).toBe(0);
});

test("the example picks three products, as taps would", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: "Show me an example" }).click();
  await expect(checked(page)).toHaveCount(3);
  await expect(page.locator("#results-title")).toBeFocused();
  expect(page.url()).toContain(stack("google-workspace", "github", "aws").slice(1));
});

test("the first screen names covered products only, in few words", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(page.locator("#tiles label .tile-name")).toHaveText(covered.map((p) => shortName(p.name)));
  let text = await page.locator("main").innerText();
  for (const p of covered) text = text.replaceAll(p.name, "").replaceAll(shortName(p.name), "");
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  console.log(`words before the first pick: ${words}`);
  expect(words).toBeLessThanOrEqual(90);
  await page.goto("/products");
  await expect(page.locator("main li a")).toHaveCount(covered.length);
  await expect(page.locator("main li")).toHaveCount(covered.length);
  await expect(page.locator("main")).toContainText(`${covered.length} products so far. More are added in batches.`);
});

test("on a small phone the first six tiles are on the first screen", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto("/");
  await ready(page);
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < 6; i++) await expect(page.locator(".tile").nth(i)).toBeInViewport({ ratio: 1 });
});

test("on a phone a bar leads to the results, and covers nothing that has the focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/");
  await ready(page);
  const bar = page.locator("#bar");
  await expect(bar).toBeHidden();
  await tile(page, "GitHub").check();
  await expect(bar).toContainText("1 picked");
  await page.locator("#search").focus();
  let looked = 0;
  for (let i = 0; i < covered.length + 1; i++) {
    await page.keyboard.press("Tab");
    if (!(await bar.isVisible())) continue;
    looked++;
    const bottom = await page.evaluate(() => (document.activeElement!.closest("label") ?? document.activeElement!).getBoundingClientRect().bottom);
    expect(bottom, `after ${i + 1} tabs`).toBeLessThanOrEqual((await bar.boundingBox())!.y + 1);
  }
  expect(looked).toBeGreaterThan(3);
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole("button", { name: "See what to do" }).click();
  await expect(page.locator("#results-title")).toBeFocused();
  await expect(page.locator("#results-title")).toBeInViewport();
  await expect(bar).toBeHidden();
});

test("the results come in the order of the specification", async ({ page }) => {
  await page.goto(stack("google-workspace", "github", "aws"));
  await ready(page);
  await expect(page.locator("#results h2")).toHaveText(["Do these first", "What an attacker could reach", "Every setting"]);
  await expect(page.locator("#output .reach h3")).toHaveText([/^Google Workspace/, /^GitHub/, /AWS/]);
  await expect(page.locator("#output .every h3")).toHaveText([/^Google Workspace: \d+ settings/, /^GitHub: \d+ settings/, /AWS.*: \d+ settings/]);
  const workspace = page.locator("#output .reach > details").first();
  await expect(workspace.locator("h4").first()).toHaveText("Your login");
  await expect(workspace.locator(".state").first()).toHaveText(/^(stays|gets smaller|goes away)$/);
  const link = page.locator("#output .reach summary").filter({ hasText: /more things?$/ }).first();
  await expect(link).toContainText("If ");
  await link.click();
  await expect(link.locator("..")).toContainText("Before: ");
  await expect(page.locator("#output .reach summary").filter({ hasText: /^Through / }).first()).toBeAttached();
});

test("the first five for a real stack, and the line that protects the sign-in", async ({ page }) => {
  const ids = ["google-workspace", "github", "aws"];
  const { model, texts } = buildModel(data);
  const steps = firstSteps(model, analyze(model, ids.map((id) => model.products.findIndex((p) => p.id === id))));
  await page.goto(stack(...ids));
  await ready(page);
  const lines = page.locator(".first > li > details > summary");
  await expect(lines).toHaveCount(5);
  for (const [i, step] of steps.entries()) {
    if (step.kind === "change") for (const s of step.change.settings) await expect(lines.nth(i)).toContainText(texts.settings[s]!.name);
  }
  await expect(lines.first()).toContainText(/Protect the sign-in for .+ and /);
  await expect(page.locator("#output > p").first()).toContainText("We don't know your settings");
  await lines.first().click();
  const signIn = page.locator(".first .sign-in .rows > li");
  expect(steps[0]!.kind).toBe("sign-in");
  await expect(signIn).toHaveCount(steps[0]!.kind === "sign-in" ? steps[0]!.settings.length : 0);
  await signIn.first().locator("summary").click();
  await expect(signIn.first()).toContainText("How to check it");
  await expect(signIn.first().getByRole("link", { name: /^Sources for: / })).toBeVisible();
  // What was opened stays open when the picks change.
  await tile(page, "Cursor").check();
  await expect(page.locator("#output .every h3")).toHaveCount(4);
  await expect(page.locator(".first .sign-in")).toHaveAttribute("open", "");
});

test("a setting that can cut off access says so on its closed line, in the results and on its page", async ({ page }) => {
  const risky = data.products.flatMap((p) => p.settings.filter((s) => s.lockout !== null).map((s) => ({ product: p.id, ...s })));
  expect(risky.length).toBeGreaterThan(0);
  await page.goto(stack(...covered.map((p) => p.id)));
  await ready(page);
  // The sections arrive a few at a time. Wait for all of them before opening.
  await expect(page.locator("#output .every > details")).toHaveCount(data.products.length);
  for (const summary of await page.locator("#output .every > details > summary").all()) await summary.click();
  const rows = page.locator("#output .every .rows > li > details:not([open]) > summary");
  await expect(rows).toHaveCount(data.products.reduce((n, p) => n + p.settings.length, 0));
  for (const s of risky) await expect(rows.filter({ hasText: s.name }).filter({ hasText: CUT }).first(), s.name).toBeVisible();
  await expect(rows.locator(".tag", { hasText: CUT })).toHaveCount(risky.length);
  const lines = page.locator(".first > li > details:not([open]) > summary");
  for (const s of risky) for (const line of await lines.filter({ hasText: s.name }).all()) await expect(line.locator(".tag", { hasText: CUT })).toBeVisible();
  for (const product of new Set(risky.map((s) => s.product))) {
    await page.goto(`/products/${product}`);
    for (const s of risky.filter((x) => x.product === product)) {
      await expect(page.locator(`#${s.id}`)).not.toHaveAttribute("open");
      await expect(page.locator(`#${s.id} > summary .tag`, { hasText: CUT })).toBeVisible();
    }
  }
});

test("lines are built when they are opened", async ({ page }) => {
  await page.goto(stack("google-workspace", "github", "aws", "azure", "entra"));
  await ready(page);
  await expect(page.locator(".way")).toHaveCount(0);
  const part = page.locator("#output .reach > details").first();
  await expect(part).not.toHaveAttribute("open");
  await expect(part.locator("summary").first()).toContainText(/your login: \d+ things?/);
  await part.locator("summary").first().click();
  await expect(part).toHaveAttribute("open", "");
  await expect(page.locator(".way").first()).toBeVisible();
});

test("old, unknown and broken shared links", async ({ page }) => {
  const [id, old] = Object.entries(codes as Record<string, string>)[0]!;
  await page.goto(`/#1.${old}`);
  await ready(page);
  await expect(checked(page)).toHaveCount(1);
  await expect(tile(page, data.list.find((p) => p.id === id)!.name)).toBeChecked();
  await expect(page.locator("#link-problem")).toBeHidden();
  const open = async (hash: string) => {
    await page.evaluate((h) => (location.hash = h), hash);
    await expect(page.locator("#link-problem")).toBeVisible();
  };
  await open(`1.${code("github")}zz`);
  await expect(page.locator("#link-problem p")).toHaveText(["1 product in this link isn't on this site."]);
  await expect(checked(page)).toHaveCount(1);
  // A product on the list that isn't covered is the same.
  await open(`1.${code("github")}${code(data.list.find((p) => p.status !== "covered")!.id)}`);
  await expect(page.locator("#link-problem p")).toHaveText(["1 product in this link isn't on this site."]);
  await open(`1.${code("github")}0`);
  await expect(page.locator("#link-problem")).toContainText("This link is cut off. Check the picks.");
  await open(`9.${code("github")}`);
  await expect(page.locator("#link-problem")).toContainText("This link was made in a form this page doesn't know.");
  await expect(checked(page)).toHaveCount(1);
  await open("nonsense");
  await tile(page, "Cursor").check();
  await expect(page.locator("#link-problem")).toBeHidden();
});

test("an address with two slashes works like the first page", async ({ page, baseURL }) => {
  await page.goto(`${baseURL}//`);
  await ready(page);
  await pick(page, "GitHub");
  await expect(page.locator("#results-title")).toHaveText("Do these first");
  expect(page.url()).toBe(`${baseURL}//#1.${code("github")}`);
  await page.getByRole("button", { name: "Remove all" }).click();
  expect(page.url()).toBe(`${baseURL}//`);
});

test("a coworker's way into Azure says that it isn't there for everybody", async ({ page }) => {
  await page.goto(stack("entra", "azure"));
  await ready(page);
  const rows = page.locator(".way", { hasText: "A coworker's login" }).locator("details.row", { hasText: "If Microsoft Azure uses your Microsoft Entra ID organization: 3 more things" });
  await expect(rows).toHaveCount(1);
  await rows.locator("> summary").click();
  const line = rows.locator("details.row", { hasText: "Give anyone access to everything in your Azure subscription" });
  await expect(line.locator("> summary .tag", { hasText: "In some setups" })).toBeVisible();
  await line.locator("> summary").click();
  await expect(line.locator(".body")).toContainText("If Microsoft Azure uses your Microsoft Entra ID organization, with “A coworker who is Global Administrator");
});

test("a link with every product opens", async ({ page }) => {
  await page.goto(stack(...data.list.map((p) => p.id)));
  await ready(page);
  await expect(checked(page)).toHaveCount(covered.length);
  await expect(page.locator("#link-problem")).toContainText("products in this link aren't on this site");
});

test("copy and print contain everything", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const ids = ["google-workspace", "github", "aws", "azure"];
  await page.goto(stack(...ids));
  await ready(page);
  const chosen = data.products.filter((p) => ids.includes(p.id));
  const links = chosen.flatMap((p) => p.links).filter((l) => ids.includes(l.to) && [l.from].flat().some((f) => ids.includes(f)));
  const expected = [...chosen.flatMap((p) => [...p.info.things.map((t) => t.text), ...p.settings.map((s) => s.name)]), ...links.map((l) => l.before)].map((t) => t.replace(/\s+/g, " "));

  await page.getByRole("button", { name: "Copy as text (Markdown)" }).click();
  await expect(page.locator("#tool-status")).toHaveText("Copied as text.");
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  for (const text of expected) expect(markdown).toContain(text);

  await expect(page.locator("#output dl")).toHaveCount(0);
  await page.evaluate(() => (window.print = () => {}));
  await page.getByRole("button", { name: "Print" }).click();
  await page.emulateMedia({ media: "print" });
  const printed = (await page.locator("#results").innerText()).replace(/\s+/g, " ");
  for (const text of expected) expect(printed).toContain(text);
  expect(printed).toContain("without any guarantee");
  expect(printed).toContain("Somebody else got in");
  await expect(page.locator(".picker")).toBeHidden();
  // The first five stand as lines.
  await expect(page.locator(".first .row:not(.sign-in) dl:visible")).toHaveCount(0);
  await expect(page.locator(".first .sign-in .rows > li").first()).toBeVisible();
  await page.evaluate(() => void window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await expect(page.locator("#output dl").first()).toBeHidden();
  await expect(page.locator("#words")).not.toHaveAttribute("open");
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.locator("#tool-status")).toContainText("Link copied.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});

test("back and forward keep the picks", async ({ page }) => {
  await page.goto(stack("github"));
  await ready(page);
  await page.locator("#output .every summary").first().click();
  await page.locator("#output .every .rows summary").first().click();
  await page.getByRole("link", { name: /^Sources for: / }).first().click();
  await expect(page.locator("h1")).toHaveText(/^If GitHub .*is compromised$/);
  // The setting it names is open.
  await expect(page.locator("#settings details[open]")).toHaveCount(1);
  await page.goBack();
  await ready(page);
  await expect(checked(page)).toHaveCount(1);
  await page.goForward();
  await expect(page.locator("h1")).toHaveText(/^If GitHub .*is compromised$/);
});

test("an address with an anchor opens that line", async ({ page }) => {
  await page.goto("/products/github#require-2fa");
  await expect(page.locator("#require-2fa")).toHaveAttribute("open", "");
  await expect(page.locator("#require-2fa > summary")).toBeInViewport();
  const other = data.products.find((p) => p.id === "github")!.settings.find((s) => s.id !== "require-2fa")!.id;
  await page.evaluate((id) => (location.hash = id), other);
  await expect(page.locator(`#${other}`)).toHaveAttribute("open", "");
});

test("every setting linked from the results exists on the product page", async ({ page, request }) => {
  await page.goto(stack(...covered.map((p) => p.id)));
  await ready(page);
  await openEverything(page);
  const hrefs = await page.getByRole("link", { name: /^Sources for: / }).evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  expect(new Set(hrefs).size).toBe(data.products.reduce((n, p) => n + p.settings.length, 0));
  const pages = new Map<string, string>();
  for (const href of new Set(hrefs)) {
    const [path, id] = href.split("#") as [string, string];
    if (!pages.has(path)) pages.set(path, await (await request.get(path)).text());
    expect(pages.get(path), href).toContain(`id="${id}"`);
  }
});

test("the words that are never used", async ({ page }) => {
  // What the site itself writes. Vendors' names for their features, such as "secure sign-in", are data.
  const theirs = data.products.flatMap((p) => [...p.settings.flatMap((s) => [s.name, s.recommended, s.lockout ?? ""]), ...p.links.flatMap((l) => [l.before, l.after])]);
  const check = (text: string, where: string) => {
    for (const sentence of theirs) if (sentence) text = text.replaceAll(sentence, "");
    expect(bannedWords(text), where).toEqual([]);
    expect(promises(text), where).toEqual([]);
  };
  await page.goto(stack(...data.list.map((p) => p.id)));
  await ready(page);
  await openEverything(page);
  check(await page.locator("main").innerText(), "results");
  check(await page.locator(".foot").innerText(), "footer");
  for (const path of ["/", "/products", "/about"]) {
    await page.goto("about:blank");
    await page.goto(path);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    // The about page's heading says that there are none.
    check((await page.locator("body").innerText()).replace("No promises", ""), path);
  }
});

test("own links are tagged on click, and the tags are gone on arrival", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => r.isNavigationRequest() && seen.push(r.url()));
  await page.goto("/products/github");
  for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!))) expect(href).not.toContain("utm_");
  for (const href of await page.locator("a[href^='http']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!))) expect(href).toContain("utm_source=whatsmyblastradius");
  await page.getByRole("link", { name: "Check it with your other products" }).click();
  await ready(page);
  expect(seen.at(-1)).toContain("utm_source=whatsmyblastradius&utm_medium=referral&utm_campaign=product");
  expect(page.url()).not.toContain("utm_");
  expect(page.url()).toContain(`/#1.${code("github")}`);
});

test("from search to results with the keyboard only", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const tabTo = async (selector: string) => {
    for (let i = 0; i < 80; i++) {
      if (await page.evaluate((s) => document.activeElement?.matches(s), selector)) return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`Tab never reaches ${selector}`);
  };
  await tabTo("#search");
  await page.keyboard.type("digitalocean");
  await expect(page.locator("#tiles label")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(checked(page)).toHaveCount(1);
  // The link before the tiles shows when it has the focus.
  await page.locator("#search").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "See the results" })).toBeFocused();
  await expect(page.getByRole("link", { name: "See the results" })).toBeInViewport();
  const address = page.url();
  await page.keyboard.press("Enter");
  await expect(page.locator("#results-title")).toBeFocused();
  expect(page.url(), "the picks stay in the address").toBe(address);
  await tabTo(".every summary");
  await page.keyboard.press("Enter");
  await tabTo(".every .rows summary");
  await page.keyboard.press("Enter");
  await expect(page.locator("#output dl").first()).toBeVisible();
});

for (const width of [320, 390]) {
  test(`no sideways scrolling at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", stack(...data.list.map((p) => p.id)), "/products", "/products/github", "/products/aws", "/about", "/nothing"]) {
      await page.goto("about:blank");
      await page.goto(path);
      if (path.includes("#1.")) {
        await ready(page);
        await openEverything(page);
      }
      if (path.startsWith("/products/")) await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, path).toBeLessThanOrEqual(0);
    }
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a product page is complete, and / says where to go", async ({ page }) => {
    const github = data.products.find((p) => p.id === "github")!;
    await page.goto("/products/github");
    const html = (await page.locator("main").textContent())!.replace(/\s+/g, " ");
    const all = [...github.info.things.map((t) => t.text), ...github.settings.flatMap((s) => [s.name, s.recommended, s.check, ...s.evidence.flatMap((e) => e.quote ?? [])])];
    for (const text of all) expect(html).toContain(text.replace(/\s+/g, " "));
    // Lines open without scripts.
    await page.locator("#reach summary").first().click();
    await expect(page.locator("#reach blockquote").first()).toBeVisible();
    for (const s of github.settings) await expect(page.locator(`#${s.id} > summary`)).toContainText(s.name);
    await page.goto("/");
    await expect(page.locator("noscript p")).toContainText("Picking needs JavaScript.");
    await expect(page.locator("noscript p")).toBeVisible();
    await expect(page.locator("#app")).toBeHidden();
    await expect(page.locator("#results")).toBeHidden();
    await expect(page.locator(".picker .links a")).toHaveCount(covered.length);
    await page.locator(".picker .links a").first().click();
    await expect(page.locator("h1")).toContainText("is compromised");
  });
});

test("with hundreds of products the tiles stand in groups, and the picked ones above them", async ({ page }) => {
  await page.goto(`http://localhost:${PORTS.synthetic}/`);
  await ready(page);
  await expect(page.locator("#tiles > details")).toHaveCount(new Set(data.categories.map((c) => c.group)).size);
  await expect(page.locator(".tile")).toHaveCount(0);
  await page.locator("#tiles > details > summary").first().click();
  await expect(page.locator("#tiles h3").first()).toBeVisible();
  await page.locator("#tiles .tile input").first().check();
  await pick(page, "GitHub");
  await expect(page.locator("#picked button")).toHaveCount(2);
  await page.locator("#search").fill("");
  await expect(page.locator("#tiles > details").first()).toHaveAttribute("open", "");
  await expect(page.locator("#tiles .tile input:checked")).toHaveCount(1);
  await page.getByRole("button", { name: /^Remove GitHub \(/ }).click();
  await expect(page.locator("#picked button")).toHaveCount(1);
  await page.locator("#picked button").click();
  await expect(page.locator("#picked")).toBeHidden();
  await expect(page.locator("#search")).toBeFocused();
  await expect(page.locator("#tiles .tile input:checked")).toHaveCount(0);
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
  /** The first five and every product are drawn. */
  const finished = async (products: number) => {
    await expect(page.locator(".first > li")).toHaveCount(5, { timeout: 30_000 });
    await expect(page.locator("#output .reach h3")).toHaveCount(products, { timeout: 30_000 });
    await expect(page.locator("#output .every h3")).toHaveCount(products, { timeout: 30_000 });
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
          document.querySelectorAll<HTMLElement>("#output .reach > details > summary")[at]!.click();
          requestAnimationFrame(() => setTimeout(() => done(performance.now() - start)));
        }),
      list++,
    ),
  );
  await expect(page.locator(".way").first()).toBeVisible();
});
