/** Looks for every quote on its source page. Network and time are passed in, so tests use fakes. */
import type { Loaded, LoadedProduct } from "../../lib/load.ts";
import type { Evidence } from "../../lib/schema.ts";
import { stripUtm } from "../../lib/links.ts";
import { containsQuote, htmlText } from "./match.ts";
import type { Refused } from "./refuse.ts";
import { parseRobots } from "./robots.ts";

export const USER_AGENT = "Mozilla/5.0 (compatible; whatsmyblastradius-quote-check/1.0; automated quote check for this site, run by an AI agent)";
const HEADERS = { "User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9", Accept: "text/html,text/markdown,text/plain,*/*" };
const WAIT = 3000;

export type FetchLike = (url: string, init: { headers: Record<string, string>; redirect: "manual"; signal: AbortSignal }) => Promise<Response>;

export interface Deps {
  fetch: FetchLike;
  sleep: (ms: number) => Promise<unknown>;
  now: () => number;
  refused: Refused;
  /** Returns the HTML of a page that needs JavaScript. */
  browser?: (url: string) => Promise<string>;
}

export interface Result {
  product: string;
  item: string;
  url: string;
  quote: string;
  /** For a link-only source: the heading it sits under. */
  where?: string;
  status: "found" | "not-found" | "not-fetched";
  reason?: string;
}

type Page = { ok: true; body: string; html: boolean } | { ok: false; status?: number; reason: string };

function fetcher(deps: Deps) {
  const last = new Map<string, number>();
  const robots = new Map<string, Promise<((path: string) => boolean) | string>>();
  const pages = new Map<string, Promise<Page>>();

  async function wait(url: URL) {
    const pause = (last.get(url.host) ?? -Infinity) + WAIT - deps.now();
    if (pause > 0) await deps.sleep(pause);
    last.set(url.host, deps.now());
  }
  const get = async (url: URL) => {
    await wait(url);
    return deps.fetch(url.href, { headers: HEADERS, redirect: "manual", signal: AbortSignal.timeout(45_000) });
  };

  /** Null if the address may be opened, else why not. */
  async function barred(url: URL): Promise<string | null> {
    const refused = deps.refused(url.href);
    if (refused) return refused;
    let rules = robots.get(url.origin);
    if (!rules) {
      rules = (async () => {
        let address = new URL("/robots.txt", url.origin);
        for (let hop = 0; hop < 5; hop++) {
          const response = await get(address);
          const location = response.headers.get("location");
          if (response.status >= 300 && response.status < 400 && location) {
            address = new URL(location, address);
            if (deps.refused(address.href)) return "robots.txt leads to a refused address";
            continue;
          }
          if (response.ok) return parseRobots(await response.text());
          // No robots.txt means no rules. A server error means we can't know them.
          if (response.status >= 400 && response.status < 500) return () => true;
          return `robots.txt answered ${response.status}`;
        }
        return "robots.txt redirects too often";
      })().catch(() => "robots.txt couldn't be fetched");
      robots.set(url.origin, rules);
    }
    const allow = await rules;
    if (typeof allow === "string") return allow;
    return allow(url.pathname + url.search) ? null : "robots.txt forbids it";
  }

  async function load(address: string): Promise<Page> {
    let url = new URL(address);
    for (let hop = 0; hop < 8; hop++) {
      const reason = await barred(url);
      if (reason) return { ok: false, reason };
      const response = await get(url);
      const location = response.headers.get("location");
      if (response.status >= 300 && response.status < 400 && location) {
        url = new URL(location, url);
        continue;
      }
      if (!response.ok) return { ok: false, status: response.status, reason: `answered ${response.status}` };
      const type = response.headers.get("content-type") ?? "";
      if (type.includes("pdf")) return { ok: false, reason: "a PDF, which this script can't read" };
      return { ok: true, body: await response.text(), html: type.includes("html") };
    }
    return { ok: false, reason: "redirects too often" };
  }

  return {
    barred,
    wait,
    page(address: string): Promise<Page> {
      let page = pages.get(address);
      if (!page) {
        page = load(address).catch((error: unknown): Page => ({ ok: false, reason: error instanceof Error ? error.message : String(error) }));
        pages.set(address, page);
      }
      return page;
    },
  };
}

type Checked = Pick<Result, "status" | "reason">;

export async function checkQuotes(data: Loaded, productIds: string[], deps: Deps): Promise<Result[]> {
  const web = fetcher(deps);
  const rendered = new Map<string, Promise<string>>();
  const classOf = new Map(data.list.map((p) => [p.id, p.class]));

  async function inBrowser(url: string, quote: string): Promise<Checked> {
    const reason = await web.barred(new URL(url));
    if (reason) return { status: "not-fetched", reason };
    let html = rendered.get(url);
    if (!html) {
      await web.wait(new URL(url));
      rendered.set(url, (html = deps.browser!(url)));
    }
    try {
      return containsQuote(htmlText(await html), quote) ? { status: "found" } : { status: "not-found", reason: "not on the page in a browser" };
    } catch (error) {
      return { status: "not-fetched", reason: `browser: ${error instanceof Error ? error.message : error}` };
    }
  }

  async function onPage(e: Evidence, quote: string): Promise<Checked> {
    const url = stripUtm(e.url).split("#")[0]!;
    const page = await web.page(url);
    if (page.ok) {
      const markdown = !page.html;
      const text = page.html ? htmlText(page.body) : page.body;
      if (containsQuote(text, quote, markdown)) return { status: "found" };
      // A page with scripts and almost no text is filled in by JavaScript.
      const empty = page.html && text.replace(/\s+/g, " ").length < 500 && /<script\b/i.test(page.body);
      if (deps.browser && page.html) return inBrowser(url, quote);
      return empty ? { status: "not-fetched", reason: "needs a real browser (--browser)" } : { status: "not-found", reason: "not on the page" };
    }
    return { status: "not-fetched", reason: page.reason };
  }

  async function inRepository(e: Evidence, repo: NonNullable<Evidence["repo"]>, quote: string): Promise<Checked> {
    const project = repo.repository ?? /^https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/([^/?#]+\/[^/?#]+)/.exec(e.url)![1]!.replace(/\.git$/, "");
    const file = repo.file.split("/").map(encodeURIComponent).join("/");
    const raw = (ref: string) => `https://raw.githubusercontent.com/${project}/${ref}/${file}`;
    const saved = await web.page(raw(repo.commit));
    if (!saved.ok) return { status: "not-fetched", reason: `saved commit: ${saved.reason}` };
    if (!containsQuote(saved.body, quote, true)) return { status: "not-found", reason: "not in the file at the saved commit" };
    if (repo.lines && !containsQuote(saved.body.split("\n").slice(repo.lines[0] - 1, repo.lines[1]).join("\n"), quote, true)) {
      return { status: "not-found", reason: `not in lines ${repo.lines.join("-")} of the saved commit` };
    }
    const newest = await web.page(raw("HEAD"));
    if (!newest.ok) {
      return newest.status === 404 ? { status: "not-found", reason: "the file is gone from the newest version" } : { status: "not-fetched", reason: `newest version: ${newest.reason}` };
    }
    return containsQuote(newest.body, quote, true) ? { status: "found" } : { status: "not-found", reason: "gone from the newest version" };
  }

  /** A link-only source has no words to look for: only its page must still answer. */
  async function reachable(e: Evidence): Promise<Checked> {
    const page = await web.page(stripUtm(e.url).split("#")[0]!);
    return page.ok ? { status: "found" } : { status: "not-fetched", reason: page.reason };
  }

  const results: Result[] = [];
  for (const id of productIds) {
    const product = data.products.find((p) => p.id === id);
    if (!product) continue;
    for (const [item, evidence] of itemsOf(product)) {
      for (const e of evidence) {
        const owner = classOf.get(id);
        const vendorSite = (owner === "C" || owner === "U") && e.from === "vendor";
        const checked: Checked = vendorSite
          ? { status: "not-fetched", reason: "refused: a class C or U vendor's own pages" }
          : e.quote === undefined
            ? await reachable(e)
            : e.repo
              ? await inRepository(e, e.repo, e.quote)
              : await onPage(e, e.quote);
        results.push({ product: id, item, url: e.url, quote: e.quote ?? "", ...(e.where ? { where: e.where } : {}), ...checked });
      }
    }
  }
  return results;
}

const itemsOf = (p: LoadedProduct): [string, Evidence[]][] => [
  ...(p.info.evidence ? [["product notes", p.info.evidence] as [string, Evidence[]]] : []),
  ...p.info.things.map((t): [string, Evidence[]] => [`thing ${t.id}`, t.evidence]),
  ...p.settings.map((s): [string, Evidence[]] => [`setting ${s.id}`, s.evidence]),
  ...p.links.map((l): [string, Evidence[]] => [`link ${l.id}`, l.evidence]),
];

/** --product (repeatable), --oldest n (by the oldest read date) or --all. */
export function chooseProducts(data: Loaded, args: { products?: string[]; oldest?: number; all?: boolean }): string[] {
  const all = data.products.map((p) => p.id);
  if (args.all) return all;
  for (const id of args.products ?? []) if (!all.includes(id)) throw new Error(`no covered product "${id}"`);
  const oldestRead = (p: LoadedProduct) => itemsOf(p).flatMap(([, e]) => e.map((x) => x.read)).sort()[0]!;
  const oldest = [...data.products]
    .sort((a, b) => oldestRead(a).localeCompare(oldestRead(b)) || a.id.localeCompare(b.id))
    .slice(0, args.oldest ?? 0)
    .map((p) => p.id);
  return [...new Set([...(args.products ?? []), ...oldest])];
}
