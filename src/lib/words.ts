/** Wording that the built pages and the checker share. Pure. */
import type { ModelProduct } from "../../lib/model.ts";

export function statusText(p: Pick<ModelProduct, "status" | "reason" | "origin">): string {
  if (p.status === "covered") return p.origin === "open-files" ? "Covered, from open files" : "Covered";
  if (p.status === "not-yet") return "Not covered yet";
  return p.reason === "forbidden" ? "Can't be covered: the terms forbid it" : "Can't be covered: unclear what the terms allow";
}

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const EFFECT_TEXT = {
  reach: "Takes lines out of reach or makes them smaller",
  entry: "Makes getting in harder. It doesn't shorten a list",
  time: "Stolen access ends sooner. It doesn't shorten a list",
  recovery: "Gives you a way back. It doesn't shorten a list",
} as const;

export const RANKING_RULE =
  "We switch on one change at a time, starting from the vendor's defaults, and count the lines it removes or makes smaller in all lists above. Lines about a whole account come first, then lines removed, then lines made smaller. On a tie, changes without a paid plan come first, then changes that can't lock people out. Changes that only work together stand as one entry. What follows further down a chain isn't counted.";

export const PRODUCTS_URL = "https://github.com/pioneerpixel/whatsmyblastradius/blob/main/PRODUCTS.md";
export const REPO_URL = "https://github.com/pioneerpixel/whatsmyblastradius";
