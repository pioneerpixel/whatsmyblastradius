/** Wording the results page and the Markdown copy share. */
import type { State } from "./engine.ts";
import type { ModelLink, SettingText, Way } from "./model.ts";

/** What a field says when the vendor's pages are silent. Exactly this, with an optional full stop. */
export const UNSAID = "The vendor doesn't say";
export const isUnsaid = (text: string | null | undefined): boolean => !!text && text.trim().replace(/\.$/, "") === UNSAID;

export const WAY_LABEL: Record<Way, string> = {
  login: "your login",
  key: "a stolen key or token",
  app: "an app, automation or AI agent",
  staff: "a coworker's login",
};

/** Headings: "If your login is compromised". A key isn't compromised, it is stolen. */
export const ifWay = (way: Way): string => (way === "key" ? "If a key or token is stolen" : `If ${WAY_LABEL[way]} is compromised`);

/** What is left of a line once every setting is in place. */
export const STATE_WORD: Record<State, string> = { full: "stays", smaller: "gets smaller", gone: "goes away" };

/** How A is connected to B. Reads well after "If " and after "or if ". Without a name, A was just named. */
export function linkPhrase(type: ModelLink["type"], from: string | null, to: string): string {
  if (type === "sso") return `${from ?? "it"} is the sign-in for ${to}`;
  if (type === "email-reset") return `${to} uses a ${from ? `${from} ` : ""}mailbox${from ? "" : " there"}`;
  if (type === "token") return `a key for ${to} is stored ${from ? `in ${from}` : "there"}`;
  if (type === "same-account") return `${to} uses ${from ? `your ${from}` : "that"} organization`;
  return `${from ?? "it"} is connected to ${to}`;
}

/** The phrases of all links that lead to the same lines, each said once. A long list is cut short. */
export function ifLinks(phrases: string[]): string {
  const all = [...new Set(phrases)];
  const shown = all.length > 3 ? [...all.slice(0, 2), null] : all;
  return `If ${shown.map((p) => (p ? `if ${p}` : `in ${all.length - 2} other ways`)).join(" or ").slice(3)}`;
}

/** The first of the first steps, when it holds more than one setting. */
export function signInTitle(names: string[]): string {
  const [shown, last] = names.length > 3 ? [names.slice(0, 2), `${names.length - 2} more`] : [names.slice(0, -1), names.at(-1)!];
  return `Protect the sign-in for ${shown.length ? `${shown.join(", ")} and ` : ""}${last}`;
}

/** Words that are never used about a result. For tests of the texts the site writes about results. */
export const bannedWords = (text: string): string[] => [...text.matchAll(/(?<![\p{L}\p{N}-])(secure|safe|complete)(?![\p{L}\p{N}-])/giu)].map((m) => m[1]!.toLowerCase());

/** Nothing here is a promise. Shown with every result, on every page and in every copy. */
export const NO_GUARANTEE = "This is information from the sources named, without any guarantee that it is right, up to date or enough for you.";
/** Always said with the results. */
export const ALWAYS_SAID = "We don't know your settings, your products may be connected in ways that aren't listed, and nothing here is a guarantee.";
export const REACH_INTRO =
  "This is in reach today with the vendors' default settings, or in some setups where a line says so. The word on each line shows what is left once every setting below is in place. “Goes away” means that a source says so.";

/** Promises, which this site doesn't make. For tests of our own words, not of quotes. */
export const promises = (text: string): string[] =>
  [...text.matchAll(/(?<!\b(?:no|isn't a|not a|without any|nothing here is a) )\bguarantee\w*|\b(?:promis(?:e|es|ed|ing)|ensur(?:e|es|ed|ing)|always|never|completely|fully|impossible|unhackable|foolproof|bulletproof|risk-free)\b|\b100 ?%/giu)].map((m) => m[0].toLowerCase());

/** Rights that everybody has stand only in the coworker list. */
export const STAFF_NOTE = "Your own login usually reaches what a coworker's does, too.";

/** Marks on a setting's line and on a thing's line. */
export const CUT_OFF = "Can cut off access";
export const SOME_SETUPS = "In some setups";
export const PAID_LINE = "May shrink less without a paid plan";

/**
 * For headings and lines: "GitHub (with Actions, Packages and Codespaces)" is GitHub, and
 * "Amazon Web Services (AWS)" is AWS, because the brackets hold its first letters. The tiles show the rest too.
 */
export function shortName(name: string): string {
  const [, long, letters] = /^(.+) \(([A-Z]{2,})\)$/.exec(name) ?? [];
  if (letters && long!.split(" ").map((w) => w[0]).join("") === letters) return letters;
  return name.replace(/ \(with [^)]*\)$/, "");
}

type Field = "lockout" | "couldBreak" | "wayBack" | "existing" | "check" | "who" | "planNote" | "default";
const OURS_NAME = { lockout: "lockout", couldBreak: "could_break", wayBack: "way_back", existing: "existing", check: "check" } as const;
/** Always shown, even when the vendor says nothing. The others fold into one line. */
const ALWAYS: Field[] = ["lockout", "wayBack", "existing"];
const FOLDED: [Field, string][] = [["default", "default"], ["who", "who can change it"], ["planNote", "plan"], ["couldBreak", "could break"], ["check", "how to check it"]];
export const HOW_BACK_UNKNOWN = `${UNSAID} how to get back in.`;

/**
 * What a page shows for a field of a setting: its text, marked if it is our reading, or null if
 * there is none or it is folded into the line of unsaid fields (see `unsaidLine`).
 */
export function fieldText(t: SettingText, field: Field): string | null {
  const text = field === "default" ? t.default : t[field];
  if (!text) return null;
  if (isUnsaid(text)) return ALWAYS.includes(field) ? text : null;
  const ours = field in OURS_NAME && t.ours.includes(OURS_NAME[field as keyof typeof OURS_NAME]);
  const marked = ours ? `${text} (our reading)` : text;
  // A lockout without a known way back says so plainly.
  return field === "lockout" && isUnsaid(t.wayBack) ? `${marked}${/[.!?)]$/.test(marked) ? "" : "."} ${HOW_BACK_UNKNOWN}` : marked;
}

/** "default, who can change it": the fields the vendor says nothing about, apart from those always shown. Null if none. */
export function unsaidLine(t: SettingText): string | null {
  const names = FOLDED.filter(([field]) => isUnsaid(field === "default" ? t.default : t[field])).map(([, name]) => name);
  return names.length ? names.join(", ") : null;
}
