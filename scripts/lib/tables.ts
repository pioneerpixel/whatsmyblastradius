/** Rewrites the product tables of PRODUCTS.md from the list. Nothing else in the file changes. */
import type { Category, ListEntry } from "../../lib/schema.ts";

const HEADER = "| Product | Why it counts | When |\n| --- | --- | --- |\n";

function when(p: ListEntry): string {
  if (p.status === "cannot") return `Can't: ${p.reason === "forbidden" ? "terms forbid it" : "terms unclear"}`;
  return `Batch ${p.batch}${p.origin === "open-files" ? ", open files" : ""}${p.status === "covered" ? ", covered" : ""}`;
}

export function writeTables(markdown: string, list: ListEntry[], categories: Category[]): string {
  let out = markdown;
  for (const category of categories) {
    const heading = new RegExp(`^#### ${category.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\(\\d+\\)$`, "m").exec(out);
    const start = heading ? out.indexOf(HEADER, heading.index) : -1;
    const next = heading ? out.indexOf("\n#", heading.index + heading[0].length) : -1;
    if (start < 0 || (next >= 0 && start > next)) throw new Error(`PRODUCTS.md has no product table for "${category.name}"`);
    const rows = list.filter((p) => p.category === category.id).map((p) => `| ${p.name} | ${p.why} | ${when(p)} |\n`);
    let end = start + HEADER.length;
    while (out[end] === "|") end = out.indexOf("\n", end) + 1 || out.length;
    out = out.slice(0, start + HEADER.length) + rows.join("") + out.slice(end);
  }
  return out;
}
