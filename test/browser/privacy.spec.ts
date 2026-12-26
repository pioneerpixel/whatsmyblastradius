/** Nothing about the chosen products leaves the browser or is stored. */
import { expect, test, type Browser } from "@playwright/test";
import { PORTS, TOKEN } from "../helpers/serve.ts";
import { code, openEverything, pick, ready, stack } from "./helpers.ts";

/** Everything somebody does on /check, and the requests it makes. */
async function visit(browser: Browser, picks: [string, string], shared: string[]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const requests: string[] = [];
  const problems: string[] = [];
  context.on("request", (r) => requests.push(`${r.method()} ${r.url()} ${r.postData() ?? ""}`));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => console.error(`policy: ${e.violatedDirective} ${e.blockedURI}`)));

  await page.goto("/check");
  await ready(page);
  for (const name of picks) {
    await pick(page, name);
    await page.locator("#search").press("Enter");
  }
  await page.locator("#search").fill("nothing with this name");
  await page.locator("#search").press("Enter");
  await page.locator("#browse summary").first().click();
  await page.locator("#browse .category summary").first().click();
  await expect(page.locator("#output .part").first()).toBeVisible();
  await openEverything(page);
  for (const button of await page.getByRole("button", { name: "Show details" }).all()) if (await button.isVisible()) await button.click();
  await page.reload();
  await ready(page);
  await expect(page.locator("#chosen-count")).toHaveText("2");

  const other = await context.newPage();
  other.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await other.goto(stack(...shared));
  await ready(other);
  await expect(other.locator("#chosen-count")).toHaveText(String(shared.length));
  await other.evaluate(() => document.fonts.ready);

  const stored = await other.evaluate(async () => ({ local: localStorage.length, session: sessionStorage.length, databases: (await indexedDB.databases()).length, cookie: document.cookie }));
  expect(stored).toEqual({ local: 0, session: 0, databases: 0, cookie: "" });
  expect(await context.cookies()).toEqual([]);
  expect(problems).toEqual([]);
  await context.close();
  return requests;
}

test("the requests don't depend on what is picked, and stay on this site", async ({ browser, baseURL }) => {
  const first = await visit(browser, ["GitHub", "DigitalOcean"], ["aws", "azure", "github"]);
  const second = await visit(browser, ["Slack", "Google Workspace"], ["cursor"]);
  expect(second.sort()).toEqual(first.sort());
  for (const request of first) {
    expect(request).toContain(`GET ${baseURL}/`);
    // A stack is "1." and codes of four characters. File names may end in "1.js".
    expect(request).not.toMatch(/(?:^|[^\w]|%23)1\.[0-9a-z]{4}|#/i);
  }
});

test("the headers of /check in all its spellings", async ({ request }) => {
  for (const path of ["/check", "/check/", "/check.html", "/check?utm_source=x"]) {
    for (const maxRedirects of [0, 5]) {
      const headers = (await request.get(path, { maxRedirects })).headers();
      expect(headers["content-security-policy"], path).toContain("default-src 'none'; script-src 'self'; connect-src 'self'");
      expect(headers["referrer-policy"]!.split(",").at(-1)!.trim(), path).toBe("no-referrer");
    }
  }
});

test("links from the checker never carry the stack", async ({ page }) => {
  await page.goto(stack("github", "aws"));
  await ready(page);
  await openEverything(page);
  const hrefs = await page.locator("a[href]").evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  for (const href of hrefs) expect(href).not.toContain("#1.");
  // The skip link moves the focus and leaves the address alone.
  await page.getByRole("link", { name: "Skip to the content" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  expect(page.url()).toContain(`#1.`);
});

test.describe("analytics, in a build with a made-up token", () => {
  const site = `http://localhost:${PORTS.analytics}`;

  async function beacons(browser: Browser, path: string) {
    const context = await browser.newContext();
    const seen: { page: string }[] = [];
    await context.route("https://static.cloudflareinsights.com/**", async (route) => {
      seen.push({ page: route.request().frame().url() });
      await route.fulfill({ contentType: "text/javascript", body: "" });
    });
    const page = await context.newPage();
    await page.goto(`${site}${path}`, { waitUntil: "networkidle" });
    const result = { seen, url: page.url(), token: await page.locator("script[data-cf-beacon]").evaluateAll((s) => s.map((x) => x.getAttribute("data-cf-beacon"))) };
    await context.close();
    return result;
  }

  test("on the other pages only", async ({ browser }) => {
    for (const path of ["/", "/products", "/about", "/products/github"]) {
      const { seen, token } = await beacons(browser, path);
      expect(seen, path).toHaveLength(1);
      expect(token[0]).toContain(TOKEN);
    }
    for (const path of ["/check", "/check.html", "/check/", stack("github"), "/nothing-here", "/404"]) {
      expect((await beacons(browser, path)).seen, path).toEqual([]);
    }
  });

  test("never with anything after the #, and a stack moves to /check first", async ({ browser }) => {
    for (const path of ["/about", "/", "/products/github", "/nothing-here"]) {
      const { seen, url } = await beacons(browser, `${path}#1.${code("github")}`);
      expect(url, path).toBe(`${site}/check#1.${code("github")}`);
      expect(seen, path).toEqual([]);
    }
    expect((await beacons(browser, "/products/github#require-2fa")).seen).toEqual([]);
  });

  test("a stack typed into an open page also moves, and in-page links leave the address alone", async ({ page }) => {
    await page.route("https://static.cloudflareinsights.com/**", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
    await page.goto(`${site}/about`);
    await page.getByRole("link", { name: "Skip to the content" }).focus();
    await page.keyboard.press("Enter");
    expect(page.url()).toBe(`${site}/about`);
    await page.evaluate((hash) => (location.hash = hash), `#1.${code("aws")}`);
    await page.waitForURL(`${site}/check#1.${code("aws")}`);
  });
});

test("the checker has no analytics in any build", async ({ request }) => {
  const html = await (await request.get(`http://localhost:${PORTS.analytics}/check`)).text();
  expect(html).not.toContain(TOKEN);
  expect(html).not.toContain("cloudflareinsights");
});
