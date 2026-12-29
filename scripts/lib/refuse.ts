/**
 * Which addresses belong to class C and U products, read from SOURCES.md. Their
 * docs and websites are never opened by script.
 *
 * A vendor's whole domain or host is refused if no class A or B source is on it.
 * On a shared host only the docs folder is refused. On GitHub the repository is
 * refused, unless SOURCES.md names it as an openly licensed file.
 */

const URLS = /https?:\/\/(?:[^\s()<>`"|\]]|\([^\s()<>`"|]*\))+/g;
const GITHUB = new Set(["github.com", "raw.githubusercontent.com", "api.github.com"]);

const urlsIn = (text: string): URL[] => [...text.matchAll(URLS)].flatMap((m) => URL.parse(m[0].replace(/[.,;:…]+$/, "")) ?? []);

const host = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, "");

/** The registrable domain, near enough: two labels, or three under a short second level such as co.uk. */
function domain(name: string): string {
  const labels = name.split(".");
  const short = labels.length > 2 && labels.at(-1)!.length === 2 && labels.at(-2)!.length <= 3;
  return labels.slice(short ? -3 : -2).join(".");
}

function repository(url: URL): string | null {
  const parts = url.pathname.split("/").filter(Boolean);
  if (url.hostname === "api.github.com") parts.shift();
  return parts.length >= 2 ? `${parts[0]}/${parts[1]!.replace(/\.git$/, "")}`.toLowerCase() : null;
}

/** The folder of a docs page, or the page itself if it has no folder. */
function folder(url: URL): string {
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length > 1) parts.pop();
  return `/${parts.join("/")}`;
}

export type Refused = (url: string) => string | null;

export function refusalRules(sources: string): Refused {
  const allowed: URL[] = [];
  const barred: { url: URL; product: string }[] = [];
  const openRepositories = new Set<string>();
  let section = 0;
  let kind = "";
  for (const line of sources.split(/\r?\n/)) {
    const heading = /^## (\d+)\./.exec(line);
    if (heading) section = Number(heading[1]);
    if (line.startsWith("### ")) kind = /^### Class ([ABCU])/.exec(line)?.[1] ?? "";
    if (section === 8 && (kind === "C" || kind === "U") && line.startsWith("| ")) {
      const cells = line.slice(2).split(" | ");
      const product = cells[0]!.replace(/\]\([^|]*?\)(?=<br>|$)|\(`[^`]*`\)|[[\]]/g, "").replace(/<br>/g, ", ").trim();
      for (const url of urlsIn(cells.slice(0, 2).join(" "))) barred.push({ url, product });
      for (const url of urlsIn(cells.slice(2).join(" "))) if (GITHUB.has(url.hostname)) openRepositories.add(repository(url) ?? "");
    } else if (section < 8 || (section === 8 && (kind === "A" || kind === "B"))) {
      allowed.push(...urlsIn(line));
    } else if (section === 9) {
      for (const url of urlsIn(line)) if (GITHUB.has(url.hostname)) openRepositories.add(repository(url) ?? "");
    }
  }
  const allowedHosts = new Set(allowed.map(host));
  const allowedDomains = new Set([...allowedHosts].map(domain));

  const domains = new Map<string, string>();
  const hosts = new Map<string, string>();
  const paths: { host: string; prefix: string; product: string }[] = [];
  const repositories = new Map<string, string>();
  for (const { url, product } of barred) {
    const name = host(url);
    if (GITHUB.has(name)) {
      const repo = repository(url);
      if (repo && !openRepositories.has(repo)) repositories.set(repo, product);
    } else if (!allowedDomains.has(domain(name))) domains.set(domain(name), product);
    else if (!allowedHosts.has(name)) hosts.set(name, product);
    else if (folder(url) !== "/") paths.push({ host: name, prefix: folder(url).toLowerCase(), product });
  }

  return (address) => {
    const url = URL.parse(address);
    if (!url || !/^https?:$/.test(url.protocol)) return "not a web address";
    const name = host(url);
    const path = url.pathname.toLowerCase();
    const product = GITHUB.has(name)
      ? repositories.get(repository(url) ?? "")
      : (domains.get(domain(name)) ?? hosts.get(name) ?? paths.find((p) => p.host === name && (path === p.prefix || path.startsWith(`${p.prefix}/`)))?.product);
    return product === undefined ? null : `refused: belongs to ${product}, class C or U`;
  };
}
