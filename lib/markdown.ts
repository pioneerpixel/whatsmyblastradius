/** The results as Markdown, for copying, in the order of the page. Pure. */
import type { Analysis, Line } from "./engine.ts";
import { firstSteps, inSomeSetups, linkGroups, otherWay, pathText, settingMarks, settingOrder, signInNames } from "./first.ts";
import { tagInternal } from "./links.ts";
import type { Model, Texts } from "./model.ts";
import {
  ALWAYS_SAID,
  CUT_OFF,
  fieldText,
  ifWay,
  NO_GUARANTEE,
  PAID_LINE,
  REACH_INTRO,
  shortName,
  signInTitle,
  SOME_SETUPS,
  STAFF_NOTE,
  STATE_WORD,
  unsaidLine,
} from "./words.ts";

export function resultsMarkdown(model: Model, texts: Texts, result: Analysis, site: string): string {
  const { products, categories, things, settings } = model;
  const out: string[] = [];
  const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
  const push = (...lines: string[]) => void out.push(...lines);
  const name = (p: number) => shortName(products[p]!.name);
  const thing = (t: number) => `${name(things[t]!.product)}: ${oneLine(texts.things[t]!.text)}`;
  const settingName = (s: number) => oneLine(texts.settings[s]!.name);
  const marked = (marks: string[]) => (marks.length ? ` (${marks.join(", ").toLowerCase()})` : "");
  const marks = settingMarks(model);
  const named = (s: number) => `${name(settings[s]!.product)}: ${settingName(s)}`;

  const page = (path: string) => `${site}${tagInternal(path, "copy")}`;
  push("# What's my blast radius", "", ALWAYS_SAID, "", NO_GUARANTEE, "", `From ${page("/")}`);

  const first = firstSteps(model, result);
  if (first.length) push("", "## Do these first", "");
  first.forEach((step, i) => {
    const ids = step.kind === "sign-in" ? step.settings : step.change.settings;
    if (step.kind === "sign-in" && ids.length > 1) {
      push(`${i + 1}. ${signInTitle(signInNames(model, result, ids))}${marked(marks(ids).filter((m) => m === CUT_OFF))}`);
      for (const s of ids) push(`   - ${named(s)}${marked(marks([s]))}`);
    } else push(`${i + 1}. ${ids.map(named).join(" and ")}${marked([...marks(ids), ...(step.kind === "change" && step.someSetups ? [SOME_SETUPS] : [])])}`);
  });

  function pushLine(line: Line) {
    const found = [
      STATE_WORD[line.after],
      ...(things[line.thing]!.whole ? ["whole account"] : []),
      ...(inSomeSetups(model, line) ? [SOME_SETUPS] : []),
      ...(line.paidOnly ? [PAID_LINE] : []),
    ];
    push(`- ${thing(line.thing)}${marked(found)}`);
    const note = texts.things[line.thing]!.whenNote;
    if (note) push(`  - ${oneLine(note)}`);
    if (line.path.length) push(`  - Path: ${oneLine(pathText(model, texts, line.path))}`);
    const stays = line.smaller.map((ref) => ("setting" in ref ? texts.settings[ref.setting]!.limits[ref.limit] : texts.links[ref.link]!.cuts[ref.cut]![ref.limit]));
    for (const text of new Set(stays)) if (text) push(`  - What stays: ${oneLine(text)}`);
    const other = otherWay(model, texts, line);
    if (other) push(`  - ${oneLine(other)}`);
  }

  if (result.covered.length) push("", "## What an attacker could reach", "", REACH_INTRO);
  for (const product of result.covered) {
    const text = texts.products[product]!;
    push("", `### ${name(product)}`);
    push("", `Sources: ${page(`/products/${products[product]!.id}`)}`);
    if (products[product]!.whoFor) push("", `For: ${products[product]!.whoFor!.toLowerCase()}`);
    push("", `Your login: ${oneLine(text.compromised ?? categories[products[product]!.category]!.compromised)}`);
    if (text.leavesOpen) push("", `Built from files the vendor publishes under an open license, not from its documentation. Left open: ${oneLine(text.leavesOpen)}`);
    for (const list of result.lists.filter((l) => l.product === product)) {
      push("", `#### ${ifWay(list.way)}`, "");
      if (list.way === "staff") push(STAFF_NOTE, "");
      const { lines } = result.details(list.product, list.way);
      lines.filter((l) => !l.path.length).forEach(pushLine);
      for (const group of linkGroups(model, lines)) {
        push("", `${group.title}${marked(group.lines.every((l) => inSomeSetups(model, l)) ? [SOME_SETUPS] : [])}:`);
        for (const { link } of group.links) push("", `${oneLine(texts.links[link]!.before)} After the changes: ${oneLine(texts.links[link]!.after)}`);
        push("");
        group.lines.forEach(pushLine);
      }
    }
  }

  if (result.covered.length) push("", "## Every setting");
  const order = settingOrder(model, result);
  for (const product of result.covered) {
    push("", `### ${name(product)}`, "");
    for (const i of order) {
      const s = settings[i]!;
      if (s.product !== product) continue;
      const t = texts.settings[i]!;
      push(`- [ ] ${settingName(i)}${marked(marks([i]))}`);
      const together = [...new Set(s.limits.flatMap((l) => l.with))].map((x) => `${settingName(x)}${marked(marks([x]).filter((m) => m === CUT_OFF))}`).join(", ");
      const advice = t.adviceFrom === "ours" ? "Our recommendation" : t.adviceFrom === "checker" ? t.adviceLabel! : t.adviceFrom === "vendor" ? "The vendor's recommendation" : "US government recommendation";
      const detail: [string, string | null][] = [
        [CUT_OFF, fieldText(t, "lockout")],
        [advice, t.recommended],
        ["Works together with", together],
        ["Plan", fieldText(t, "planNote")],
        ["Who can change it", fieldText(t, "who")],
        ["Existing access", fieldText(t, "existing")],
        ["Could break", fieldText(t, "couldBreak")],
        ["Way back", fieldText(t, "wayBack")],
        ["How to check", fieldText(t, "check")],
        ["The vendor doesn't say", unsaidLine(t)],
      ];
      for (const [label, value] of detail) if (value) push(`  - ${label}: ${oneLine(value)}`);
    }
  }
  return `${out.join("\n")}\n`;
}
