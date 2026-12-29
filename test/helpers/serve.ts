/**
 * The local server of the browser tests. It serves a build the way Cloudflare Pages does:
 * public/_redirects and _headers apply, about.html answers /about, and unknown paths get 404.html.
 * Run as a script it builds the site twice and starts three servers:
 * the site, the site with a made-up analytics token, and the site with made-up data for every product.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeBundle } from "../../lib/bundle.ts";
import { buildModel } from "../../lib/model.ts";
import { syntheticData } from "./synthetic.ts";

export const PORTS = { site: 4510, analytics: 4511, synthetic: 4512 };
export const TOKEN = "made-up-token";

const root = fileURLToPath(new URL("../..", import.meta.url));
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/** Cloudflare's _headers: every matching rule applies, and a header set twice is joined with a comma. `! Name` takes away what came before. */
export function headerRules(text: string) {
  const rules: { match: RegExp; headers: [string, string][] }[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      const pattern = line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      rules.push({ match: new RegExp(`^${pattern}$`), headers: [] });
    } else if (line.trim().startsWith("!")) {
      rules.at(-1)!.headers.push([line.trim().slice(1).trim(), ""]);
    } else {
      const at = line.indexOf(":");
      rules.at(-1)!.headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
    }
  }
  return (path: string) => {
    const out: Record<string, string> = {};
    for (const rule of rules) {
      if (!rule.match.test(path)) continue;
      for (const [name, value] of rule.headers) {
        if (!value) delete out[name];
        else out[name] = out[name] ? `${out[name]}, ${value}` : value;
      }
    }
    return out;
  };
}

/** Cloudflare's _redirects, the plain lines only: from, to, status. */
export function redirectRules(text: string) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("#"));
  return new Map(lines.map((line) => line.trim().split(/\s+/)).map(([from, to, status]) => [from!, { to: to!, status: Number(status) }]));
}

export function serve(dir: string, port: number, instead: (path: string) => string | undefined = () => undefined) {
  const headersFor = headerRules(readFileSync(join(dir, "_headers"), "utf8"));
  const redirects = redirectRules(readFileSync(join(dir, "_redirects"), "utf8"));
  const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
  return createServer((request, response) => {
    const url = new URL(`http://localhost${request.url!}`);
    // Cloudflare serves "//" as "/".
    const path = decodeURIComponent(url.pathname).replace(/^\/+/, "/");
    const headers = headersFor(path);
    // Redirects come before files.
    const redirect = redirects.get(path);
    if (redirect) {
      response.writeHead(redirect.status, { ...headers, Location: `${redirect.to}${url.search}` }).end();
      return;
    }
    const clean = path.replace(/\.html$/, "").replace(/(?<=.)\/$/, "").replace(/^\/index$/, "/");
    if (clean !== path) {
      response.writeHead(308, { ...headers, Location: `${clean}${url.search}` }).end();
      return;
    }
    const replaced = instead(path);
    if (replaced !== undefined) {
      response.writeHead(200, { ...headers, "Content-Type": TYPES[".json"]! }).end(replaced);
      return;
    }
    let file = resolve(dir, `.${path === "/" ? "/index.html" : path}`);
    if (!isFile(file)) file += ".html";
    const found = file.startsWith(resolve(dir)) && isFile(file) && !/_(headers|redirects)$/.test(file);
    if (!found) file = join(dir, "404.html");
    response.writeHead(found ? 200 : 404, { ...headers, "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(readFileSync(file));
  }).listen(port);
}

function main() {
  const site = join(root, "dist");
  const analytics = join(root, "node_modules/.cache/wmbr-analytics");
  const env = { ...process.env };
  delete env.PUBLIC_ANALYTICS_TOKEN;
  delete env.PUBLIC_SITE_URL;
  execSync("npx astro build", { cwd: root, env, stdio: "inherit" });
  execSync(`npx astro build --outDir "${analytics}"`, { cwd: root, env: { ...env, PUBLIC_ANALYTICS_TOKEN: TOKEN }, stdio: "inherit" });

  const data = syntheticData();
  const bundle = makeBundle(data);
  const reach = bundle.reach;
  const texts = JSON.stringify({ ...JSON.parse(bundle.texts), settingIds: buildModel(data).ids.settings });
  serve(analytics, PORTS.analytics);
  serve(site, PORTS.synthetic, (path) => (path.startsWith("/data/reach.") ? reach : path.startsWith("/data/texts.") ? texts : undefined));
  // Last: the tests wait for this one.
  serve(site, PORTS.site);
}

if (import.meta.url === pathToFileURL(process.argv[1]!).href) main();
