/** Addresses: tags on links, and highlighting of the quoted words. */
import type { Evidence } from "./schema.ts";

const SOURCE = "whatsmyblastradius";
const tags = (campaign: string) => `utm_source=${SOURCE}&utm_medium=referral&utm_campaign=${encodeURIComponent(campaign)}`;

/** Splits by hand: URL and URLSearchParams would rewrite an existing query. */
function split(url: string): { base: string; query: string[]; hash: string | null } {
  const at = url.indexOf("#");
  const rest = at < 0 ? url : url.slice(0, at);
  const q = rest.indexOf("?");
  const query = q < 0 ? [] : rest.slice(q + 1).split("&").filter(Boolean);
  return { base: q < 0 ? rest : rest.slice(0, q), query: query.filter((p) => !p.startsWith("utm_")), hash: at < 0 ? null : url.slice(at + 1) };
}

const join = (base: string, query: string[], hash: string | null) => `${base}${query.length ? `?${query.join("&")}` : ""}${hash === null ? "" : `#${hash}`}`;

/** "-" marks a prefix or suffix in a text directive, and the rest would end a Markdown link. */
const encodeText = (text: string) =>
  encodeURIComponent(text).replace(/[-!'()*~_]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);

// Fewer words marked the wrong sentence on some pages.
const WORDS = 10;
const LONG = 24;

/** The text directive: the whole quote if short and in one block, else its first and last words. */
function directive(quote: string): string {
  const blocks = quote.split(/\n+/).map((b) => b.trim().split(/\s+/).filter(Boolean)).filter((b) => b.length);
  const words = blocks.flat();
  if (blocks.length <= 1 && words.length <= LONG) return encodeText(words.join(" "));
  // Start and end each stay inside one block; the range between may cross blocks.
  const start = blocks[0]!.slice(0, WORDS);
  const last = blocks.at(-1)!;
  const end = last.slice(-WORDS);
  return `${encodeText(start.join(" "))},${encodeText(end.join(" "))}`;
}

/** A link to another site. */
export function outgoing(url: string, campaign: string, highlight?: string): string {
  const { base, query, hash } = split(url);
  let fragment = hash;
  if (highlight?.trim()) fragment = `${(hash ?? "").split(":~:")[0]}:~:text=${directive(highlight)}`;
  return join(base, [...query, ...tags(campaign).split("&")], fragment);
}

/** The link to the source of a piece of evidence: its quoted words on the readable page, or its lines in a repository. */
export function sourceLink(evidence: Pick<Evidence, "url" | "repo"> & { quote?: string | undefined }, campaign: string): string {
  const repo = evidence.repo;
  const project = /^https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/([^/?#]+\/[^/?#]+)/.exec(evidence.url)?.[1];
  if (!repo || !project) return outgoing(evidence.url, campaign, evidence.quote);
  const file = repo.file.split("/").map(encodeURIComponent).join("/");
  const lines = repo.lines ? `#L${repo.lines[0]}-L${repo.lines[1]}` : "";
  return outgoing(`https://github.com/${project.replace(/\.git$/, "")}/blob/${repo.commit}/${file}?plain=1${lines}`, campaign);
}

/** Added to our own links on click. */
export function tagInternal(path: string, campaign: string): string {
  const { base, query, hash } = split(path);
  return join(base, [...query, ...tags(campaign).split("&")], hash);
}

/** Removed on arrival. The hash is kept. */
export function stripUtm(url: string): string {
  const { base, query, hash } = split(url);
  return join(base, query, hash);
}
