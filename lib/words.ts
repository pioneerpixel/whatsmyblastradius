/** Wording the results page and the Markdown copy share. */
import type { Way } from "./model.ts";

export const WAY_LABEL: Record<Way, string> = {
  login: "your login",
  key: "a stolen key or token",
  app: "an app, automation or AI agent",
  staff: "a coworker's login",
};

/** Words that are never used about a result. For tests of the texts the site writes about results. */
export const bannedWords = (text: string): string[] => [...text.matchAll(/(?<![\p{L}\p{N}-])(secure|safe|complete)(?![\p{L}\p{N}-])/giu)].map((m) => m[1]!.toLowerCase());
