import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validateData } from "../lib/load.ts";
import { checkQuotes, chooseProducts, USER_AGENT, type FetchLike } from "../scripts/lib/check.ts";
import { containsQuote, htmlText } from "../scripts/lib/match.ts";
import { refusalRules } from "../scripts/lib/refuse.ts";
import { parseRobots } from "../scripts/lib/robots.ts";
import { COMMIT, evidence, exampleData } from "./helpers/example.ts";

const sources = readFileSync(new URL("../SOURCES.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const refused = refusalRules(sources);

test("refuses every docs address of class C and U products", () => {
  let checked = 0;
  let kind = "";
  for (const line of sources.split("\n## 8.")[1]!.split("\n## 9.")[0]!.split("\n")) {
    if (line.startsWith("### ")) kind = /^### Class ([CU])/.exec(line)?.[1] ?? "";
    if (!kind || !line.startsWith("| ")) continue;
    for (const match of line.split(" | ")[0]!.matchAll(/\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)|`(https?:\/\/[^`\s]+)`/g)) {
      const url = (match[1] ?? match[2])!;
      if (/github(usercontent)?\.com/.test(url)) continue;
      checked++;
      assert.notEqual(refused(url), null, url);
    }
  }
  assert.ok(checked > 100, `only ${checked}`);
});

test("refuses the websites of those vendors too", () => {
  for (const url of ["https://www.apple.com/anything", "https://help.brevo.com/x", "https://www.brevo.com/", "https://clerk.com/docs/x", "https://docs.databricks.com/aws/en/security/auth/"]) {
    assert.notEqual(refused(url), null, url);
  }
});

test("allows class A and B docs and the open files", () => {
  for (const url of [
    "https://docs.github.com/en/organizations",
    "https://docs.digitalocean.com/platform/teams/roles/",
    "https://docs.grok.com/build/overview",
    "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html",
    "https://docs.cloud.google.com/iam/docs/x",
    "https://knowledge.workspace.google.com/admin/x",
    "https://raw.githubusercontent.com/clerk/openapi-specs/main/LICENSE",
    "https://github.com/databricks/terraform-provider-databricks/blob/main/docs/x.md",
    "https://raw.githubusercontent.com/cisagov/ScubaGear/main/README.md",
    "https://raw.githubusercontent.com/MicrosoftDocs/entra-docs/main/README.md",
    "https://learn.microsoft.com/en-us/windows-server/identity/x",
  ]) {
    assert.equal(refused(url), null, url);
  }
});

test("shared hosts are refused by path, and GitHub by repository", () => {
  const rules = refusalRules(
    [
      "## 8. Every",
      "### Class B: x",
      '| [Ok](https://shared.example.com/ok/docs/page) | "t" ([source](https://shared.example.com/terms)) | |',
      "### Class C: y",
      '| [No](https://shared.example.com/no/docs/page) | "t" | |',
      "| [Repo](https://github.com/no/docs/blob/main/a.md) | x | [open](https://github.com/no/open) |",
      "## 9. Open",
    ].join("\n"),
  );
  assert.notEqual(rules("https://shared.example.com/no/docs/other"), null);
  assert.equal(rules("https://shared.example.com/ok/docs/page"), null);
  assert.notEqual(rules("https://raw.githubusercontent.com/no/docs/main/a.md"), null);
  assert.equal(rules("https://github.com/no/open/blob/main/a.md"), null);
});

test("robots rules", () => {
  const rules = parseRobots("User-agent: other\nDisallow: /\n\nUser-agent: *\nDisallow: /private\nAllow: /private/ok\nDisallow: /*.pdf$\n");
  assert.equal(rules("/docs"), true);
  assert.equal(rules("/private/x"), false);
  assert.equal(rules("/private/ok"), true);
  assert.equal(rules("/a.pdf"), false);
  assert.equal(rules("/a.pdf?x"), true);
  assert.equal(parseRobots("User-agent: whatsmyblastradius-quote-check\nDisallow: /\nUser-agent: *\nAllow: /")("/x"), false);
});

test("matches word for word across markup, spacing and typographic quotes", () => {
  const text = htmlText("<p>Grant <code>roles/<wbr>storage.admin</code> to the\n  <b>owner</b>&rsquo;s “app”.</p><script>x</script>");
  assert.ok(containsQuote(text, "Grant roles/storage.admin to the owner's \"app\"."));
  assert.ok(!containsQuote(text, "Grant roles/storage.admin to an owner"));
  assert.ok(!containsQuote("unsecured keys", "secured keys"));
  assert.ok(containsQuote(htmlText("<li>One</li><li>Two</li>"), "One Two"));
  assert.ok(containsQuote("- With **full** `access`, [see this](https://x) now", "With full access, see this now", true));
});

/** A fake web: address to page. */
function web(pages: Record<string, { status?: number; body?: string; type?: string; location?: string }>) {
  const calls: { url: string; at: number; headers: Record<string, string> }[] = [];
  let now = 0;
  const fetch: FetchLike = async (url, init) => {
    calls.push({ url, at: now, headers: init.headers });
    const page = pages[url] ?? { status: 404 };
    return new Response(page.body ?? "", {
      status: page.status ?? 200,
      headers: { "content-type": page.type ?? "text/html", ...(page.location ? { location: page.location } : {}) },
    });
  };
  const deps = { fetch, now: () => now, sleep: async (ms: number) => void (now += ms), refused };
  return { calls, deps };
}

const data = validateData(exampleData());
const one = (change: Record<string, unknown>) => {
  const raw = exampleData() as any;
  raw.products.aws.product.things[0].evidence = [evidence(["reach"], change)];
  raw.products.aws.settings = {};
  raw.products.aws.links = {};
  return validateData(raw);
};
const page = `<p>A made-up sentence for tests.</p>${"<p>More words on this page.</p>".repeat(40)}`;

test("finds quotes, waits between requests and sends the honest headers", async () => {
  const { calls, deps } = web({ "https://docs.example.com/page": { body: page } });
  const results = await checkQuotes(data, ["aws"], deps);
  assert.ok(results.length > 0 && results.every((r) => r.status === "found"), JSON.stringify(results));
  assert.equal(calls.length, 2, "robots.txt and one page, each once");
  assert.ok(calls[1]!.at - calls[0]!.at >= 3000);
  assert.deepEqual(calls[1]!.headers, { "User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9", Accept: "text/html,text/markdown,text/plain,*/*" });
  assert.ok(!USER_AGENT.includes("@"));
});

test("reports not found, robots, errors, redirects and empty pages", async () => {
  const run = async (pages: Parameters<typeof web>[0]) => (await checkQuotes(one({}), ["aws"], web(pages).deps))[0]!;
  const url = "https://docs.example.com/page";
  assert.equal((await run({ [url]: { body: "<p>Other words.</p>".repeat(60) } })).status, "not-found");
  assert.match((await run({ [url]: { status: 403 } })).reason!, /403/);
  assert.match((await run({ [url]: { body: '<div id="app"></div><script src="a.js"></script>' } })).reason!, /real browser/);
  assert.match((await run({ "https://docs.example.com/robots.txt": { body: "User-agent: *\nDisallow: /", type: "text/plain" } })).reason!, /robots/);
  assert.match((await run({ "https://docs.example.com/robots.txt": { status: 500 } })).reason!, /robots/);
  assert.match((await run({ [url]: { status: 302, location: "https://www.apple.com/x" } })).reason!, /refused/);
  assert.equal((await run({ [url]: { status: 301, location: "/new" }, "https://docs.example.com/new": { body: page } })).status, "found");
});

test("never requests a refused address", async () => {
  const { calls, deps } = web({});
  const result = await checkQuotes(one({ url: "https://help.brevo.com/x" }), ["aws"], deps);
  assert.equal(result[0]!.status, "not-fetched");
  assert.match(result[0]!.reason!, /refused/);
  assert.equal(calls.length, 0);
});

test("uses the browser only when asked", async () => {
  const { deps } = web({ "https://docs.example.com/page": { body: "<script></script>" } });
  const [r] = await checkQuotes(one({}), ["aws"], { ...deps, browser: async () => page });
  assert.equal(r!.status, "found");
});

test("repository files: the saved commit and the newest version", async () => {
  const d = one({ from: "vendor-files", url: "https://github.com/o/r", repo: { file: "docs/a.md", commit: COMMIT, lines: [2, 2] } });
  const saved = `https://raw.githubusercontent.com/o/r/${COMMIT}/docs/a.md`;
  const newest = "https://raw.githubusercontent.com/o/r/HEAD/docs/a.md";
  const good = { body: "# T\nA **made-up** sentence for tests.\n", type: "text/plain" };
  const run = async (pages: Parameters<typeof web>[0]) => (await checkQuotes(d, ["aws"], web(pages).deps))[0]!;
  assert.equal((await run({ [saved]: good, [newest]: good })).status, "found");
  assert.match((await run({ [saved]: good, [newest]: { body: "gone", type: "text/plain" } })).reason!, /newest/);
  assert.match((await run({ [saved]: good })).reason!, /newest/);
  assert.match((await run({ [saved]: { body: "A made-up sentence for tests.\nx\n", type: "text/plain" }, [newest]: good })).reason!, /lines/);
});

test("chooses products", () => {
  assert.deepEqual(chooseProducts(data, { all: true }), ["aws", "github", "google-workspace"]);
  assert.deepEqual(chooseProducts(data, { products: ["github"] }), ["github"]);
  assert.deepEqual(chooseProducts(one({ read: "2026-01-01" }), { oldest: 1 }), ["aws"]);
  assert.throws(() => chooseProducts(data, { products: ["nothing"] }), /nothing/);
  assert.deepEqual(chooseProducts(data, {}), []);
});
