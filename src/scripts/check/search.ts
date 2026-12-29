/** Ranks products for a search: exact, prefix, word start, contains. Names first, then other names, then the vendor. Pure. */
import type { ModelProduct } from "../../../lib/model.ts";

export interface Hit {
  product: number;
  /** The other name that matched, if the name itself didn't. */
  other: string | null;
}

const byName = new Intl.Collator("en");

export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

/** "digital ocean" and "git-hub" find DigitalOcean and GitHub. */
const joined = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

const wordStart = (text: string, q: string) => {
  for (let at = text.indexOf(q); at > 0; at = text.indexOf(q, at + 1)) if (!/[\p{L}\p{N}]/u.test(text[at - 1]!)) return true;
  return false;
};

export function search(products: ModelProduct[], query: string): Hit[] {
  const q = plain(query);
  if (!q) return [];
  const j = joined(q);
  const holds = (name: string) => name.includes(q) || (j.length > 2 && joined(name).includes(j));
  const found: [rank: number, hit: Hit][] = [];
  products.forEach((p, i) => {
    const name = plain(p.name);
    const names = [name, ...p.otherNames.map(plain)];
    const vendor = plain(p.vendor);
    const rank =
      name === q ? 0
      : names.includes(q) ? 1
      : name.startsWith(q) ? 2
      : names.some((n) => n.startsWith(q)) ? 3
      : names.some((n) => wordStart(n, q)) ? 4
      : vendor.startsWith(q) || wordStart(vendor, q) ? 5
      : names.some((n) => n.includes(q)) ? 6
      : vendor.includes(q) ? 7
      : j.length > 2 && names.some((n) => joined(n).startsWith(j)) ? 8
      : j.length > 2 && names.some((n) => joined(n).includes(j)) ? 9
      : -1;
    if (rank >= 0) found.push([rank, { product: i, other: holds(name) ? null : (p.otherNames.find((n) => holds(plain(n))) ?? null) }]);
  });
  return found.sort(([a, x], [b, y]) => a - b || byName.compare(products[x.product]!.name, products[y.product]!.name)).map(([, hit]) => hit);
}
