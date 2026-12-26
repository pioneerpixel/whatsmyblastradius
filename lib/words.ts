/** Wording the results page and the Markdown copy share. */
import type { Way } from "./model.ts";

export const WAY_LABEL: Record<Way, string> = {
  login: "your login",
  key: "a stolen key or token",
  app: "an app, automation or AI agent",
  staff: "a coworker's login",
};

/** Headings: "If your login is compromised". A key isn't compromised, it is stolen. */
export const ifWay = (way: Way): string => (way === "key" ? "If a key or token is stolen" : `If ${WAY_LABEL[way]} is compromised`);

/** Words that are never used about a result. For tests of the texts the site writes about results. */
export const bannedWords = (text: string): string[] => [...text.matchAll(/(?<![\p{L}\p{N}-])(secure|safe|complete)(?![\p{L}\p{N}-])/giu)].map((m) => m[1]!.toLowerCase());

/** Nothing here is a promise. Shown with every result, on every page and in every copy. */
export const NO_GUARANTEE = "This is information from the sources named, without any guarantee that it is right, up to date or enough for you.";
export const OUT_OF_REACH = "“Out of reach” means that a source says this access is gone. That isn't a guarantee.";

/** Promises, which this site doesn't make. For tests of our own words, not of quotes. */
export const promises = (text: string): string[] =>
  [...text.matchAll(/(?<!\b(?:no|isn't a|not a|without any) )\bguarantee\w*|\b(?:promis(?:e|es|ed|ing)|ensur(?:e|es|ed|ing)|always|never|completely|fully|impossible|unhackable|foolproof|bulletproof|risk-free)\b|\b100 ?%/giu)].map((m) => m[0].toLowerCase());

/** Rights that everybody has stand only in the coworker list. */
export const STAFF_NOTE = "What every coworker's login reaches, your own login usually reaches too. Your list doesn't repeat it.";

/** For headings and sentences: "GitHub (with Actions, Packages and Codespaces)" is GitHub. The picker and the lists show the whole name. */
export const shortName = (name: string): string => name.replace(/ \(with [^)]*\)$/, "");
