/** Wording that the built pages and the picker share. Pure. */
import type { SettingText } from "../../lib/model.ts";
import { CUT_OFF, fieldText, unsaidLine } from "../../lib/words.ts";

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const ADVICE = { vendor: "The vendor's recommendation", "us-government": "US government recommendation", ours: "Our recommendation" };

/** What an opened setting says, in this order. `together` names the settings it only works with. */
export function settingRows(t: SettingText, together: string[]): [label: string, text: string][] {
  const rows: [string, string | null][] = [
    [CUT_OFF, fieldText(t, "lockout")],
    [t.adviceFrom === "checker" ? t.adviceLabel! : ADVICE[t.adviceFrom], t.recommended],
    ["Works together with", together.join(", ")],
    ["Could break", fieldText(t, "couldBreak")],
    ["Way back", fieldText(t, "wayBack")],
    ["Plan", fieldText(t, "planNote")],
    ["Who can change it", fieldText(t, "who")],
    ["Existing access", fieldText(t, "existing")],
    ["How to check it", fieldText(t, "check")],
    ["The vendor doesn't say", unsaidLine(t)],
  ];
  return rows.filter((row): row is [string, string] => !!row[1]);
}

export const RANKING_RULE =
  "We switch on one change at a time, starting from the vendor's defaults, and count the lines it removes or makes smaller in all lists. Lines about a whole account come first, then lines removed, then lines made smaller. On a tie, changes without a paid plan come first, then changes that can't lock people out. Changes that only work together stand as one entry. What follows further down a chain isn't counted.";

export const REPO_URL = "https://github.com/pioneerpixel/whatsmyblastradius";
