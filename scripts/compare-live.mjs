// After a deploy: every built file has to be served as it was built.
// Cloudflare needs a moment to switch over, so a difference is tried again.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const base = "https://whatsmyblastradius.pages.dev";
const skip = new Set(["_headers", "_redirects", "404.html"]);
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative("dist", join(entry.parentPath, entry.name)).split(sep).join("/"))
  .filter((file) => !skip.has(file));

async function differs(file) {
  const path = file === "index.html" ? "/" : "/" + file.replace(/\.html$/, "");
  const response = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  const body = Buffer.from(await response.arrayBuffer());
  return response.status === 200 && body.equals(readFileSync(join("dist", file))) ? null : `${response.status} ${path}`;
}

let bad = [];
for (let attempt = 1; attempt <= 5; attempt++) {
  bad = [];
  for (const file of files) {
    const difference = await differs(file).catch((error) => `${file}: ${error.message}`);
    if (difference) bad.push(difference);
  }
  if (!bad.length) break;
  if (attempt < 5) await sleep(20_000);
}
console.log(`${files.length} files, ${files.length - bad.length} identical, ${bad.length} different`);
for (const line of bad.slice(0, 20)) console.log(line);
process.exitCode = bad.length || !files.length ? 1 : 0;
