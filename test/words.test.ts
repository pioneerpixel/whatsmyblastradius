/** What a page says about a setting: unknowns, a lockout without a way back, and our own reading. */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { SettingText } from "../lib/model.ts";
import { CUT_OFF, fieldText, HOW_BACK_UNKNOWN, promises, unsaidLine } from "../lib/words.ts";
import { settingRows } from "../src/lib/words.ts";

const UNSAID = "The vendor doesn't say";
const text = (extra: Partial<SettingText> = {}): SettingText => ({
  name: "A setting",
  recommended: "On",
  adviceFrom: "vendor",
  adviceLabel: null,
  planNote: "Paid plan",
  who: "An owner",
  couldBreak: "Old scripts",
  lockout: null,
  wayBack: "Switch it off",
  check: "Open the page",
  existing: "Stays valid",
  default: "Off",
  ours: [],
  limits: [],
  ...extra,
});

test("a lockout without a known way back says so, plainly", () => {
  const rows = settingRows(text({ lockout: "Owners can be locked out.", wayBack: UNSAID }), []);
  assert.deepEqual(rows[0], [CUT_OFF, `Owners can be locked out. ${HOW_BACK_UNKNOWN}`]);
  assert.equal(HOW_BACK_UNKNOWN, "The vendor doesn't say how to get back in.");
  assert.equal(fieldText(text({ lockout: "Locked out" , wayBack: "Ask support."}), "lockout"), "Locked out");
});

test("the way back and existing access always show, even unknown", () => {
  const labels = settingRows(text({ wayBack: UNSAID, existing: UNSAID }), []).map(([l]) => l);
  assert.ok(labels.includes("Way back") && labels.includes("Existing access"));
  assert.ok(!settingRows(text(), []).some(([l]) => l === "The vendor doesn't say"));
});

test("other unknowns fold into one short line, with the plain field names", () => {
  const t = text({ default: UNSAID, who: UNSAID, check: `${UNSAID}.` });
  assert.equal(unsaidLine(t), "default, who can change it, how to check it");
  const rows = settingRows(t, []);
  assert.deepEqual(rows.at(-1), [UNSAID, "default, who can change it, how to check it"]);
  assert.ok(!rows.some(([l]) => l === "Who can change it" || l === "How to check it"));
  assert.equal(unsaidLine(text()), null);
});

test("a field of our own reasoning is labelled as our reading", () => {
  const t = text({ ours: ["could_break", "lockout"], lockout: "Locks out owners." });
  assert.equal(fieldText(t, "couldBreak"), "Old scripts (our reading)");
  assert.equal(fieldText(t, "check"), "Open the page");
  assert.match(fieldText(t, "lockout")!, /^Locks out owners\. \(our reading\)$/);
});

test("the new page texts make no promises", () => {
  assert.deepEqual(promises(`${HOW_BACK_UNKNOWN} (our reading) ${UNSAID}: default, who can change it`), []);
});
