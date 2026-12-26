/** The results as Markdown, for copying. Pure. */
import type { Analysis } from "./engine.ts";
import type { Model, Texts } from "./model.ts";
import { ifWay, NO_GUARANTEE, OUT_OF_REACH, shortName, STAFF_NOTE, WAY_LABEL } from "./words.ts";

const STATUS = { covered: "covered", "not-yet": "not covered yet", cannot: "can't be covered" } as const;
const STATE = { full: "still reached", smaller: "smaller", gone: "out of reach" } as const;

export function resultsMarkdown(model: Model, texts: Texts, result: Analysis): string {
  const { products, things, settings, links } = model;
  const out: string[] = [];
  const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
  const push = (...lines: string[]) => void out.push(...lines);
  const name = (p: number) => shortName(products[p]!.name);
  const thing = (t: number) => `${name(things[t]!.product)}: ${oneLine(texts.things[t]!.text)}`;
  const paid = (s: number) => (settings[s]!.plan === "none" ? [] : [settings[s]!.plan === "paid" ? "needs a paid plan" : "needs a paid plan for private projects"]);

  push("# What an attacker could reach", "");
  push(`We don't know your settings. Links between products count only if you connected them. A line is one thing somebody could do. ${OUT_OF_REACH} ${NO_GUARANTEE}`);
  if (result.uncovered.length) {
    const n = result.uncovered.length;
    const all = result.chosen.length;
    push("", `${n} of your ${all} product${all === 1 ? "" : "s"} ${n === 1 ? "isn't" : "aren't"} covered, so this list is incomplete.`);
  }
  const unlinked = result.unlinkedPairs;
  if (unlinked) push("", `${unlinked} pair${unlinked === 1 ? "" : "s"} of your products: links not covered.`);

  for (const product of result.covered) {
    push("", `## ${name(product)}`);
    const open = texts.products[product]?.leavesOpen;
    if (open) push("", `Built from files the vendor publishes under an open license, not from its documentation. Left open: ${oneLine(open)}`);
    for (const list of result.lists.filter((l) => l.product === product)) {
      const smaller = list.smaller ? `, ${list.smaller} of them smaller` : "";
      push("", `### ${ifWay(list.way)}`, "");
      push(`After every change, ${WAY_LABEL[list.way]} still reaches ${list.after} of ${list.before} line${list.before === 1 ? "" : "s"}${smaller}.`, "");
      if (list.way === "staff") push(STAFF_NOTE, "");
      const { lines, notes } = result.details(list.product, list.way);
      for (const line of lines) {
        const marks = [STATE[line.after], ...(things[line.thing]!.whole ? ["whole account"] : []), ...(line.paidOnly ? ["only a paid change affects this line"] : [])];
        push(`- ${thing(line.thing)} (${marks.join(", ")})`);
        const note = texts.things[line.thing]!.whenNote;
        if (note) push(`  - ${oneLine(note)}`);
        if (line.path.length) {
          const via = line.path.map((s, i) => `${i ? "then through" : "Only if you connected them: through"} ${name(things[s.via]!.product)}, with “${oneLine(texts.things[s.via]!.text)}”`);
          push(`  - ${via.join(", ")}`);
        }
        for (const ref of line.smaller) {
          const stays = "setting" in ref ? texts.settings[ref.setting]!.limits[ref.limit] : texts.links[ref.link]!.cuts[ref.cut]![ref.limit];
          if (stays) push(`  - What stays: ${oneLine(stays)}`);
        }
      }
      for (const note of notes) {
        const text = texts.links[note.link]!;
        push(`- ${oneLine(text.before)} After the changes: ${oneLine(text.after)} What follows from there isn't covered.`);
      }
    }
  }

  if (result.standalone.length) {
    push("", "## Links from products that aren't covered", "");
    for (const link of result.standalone) push(`- ${name(links[link]!.to)}: ${oneLine(texts.links[link]!.before)} After the changes: ${oneLine(texts.links[link]!.after)}`);
  }

  const entry = settings.flatMap((s, i) => (s.effect === "entry" && result.covered.includes(s.product) ? [i] : []));
  if (entry.length) {
    push("", "## Making it harder to get in", "", "These don't shorten the lists above, but they make getting in harder. The checklist has the details.", "");
    for (const s of entry) push(`- ${name(settings[s]!.product)}: ${oneLine(texts.settings[s]!.name)}`);
  }

  if (result.ranking.length) {
    push("", "## Changes that cut the most", "");
    push("We switch on one change at a time, starting from the vendor's defaults, and count the lines it removes or makes smaller in all lists above. Lines about a whole account come first. What follows further down a chain isn't counted.", "");
    result.ranking.forEach((change, i) => {
      const names = change.settings.map((s) => `${name(settings[s]!.product)}: ${oneLine(texts.settings[s]!.name)}`);
      const marks = [
        `whole account: ${change.whole}`,
        `removed: ${change.removed}`,
        `smaller: ${change.smaller}`,
        ...new Set(change.settings.flatMap(paid)),
        ...(change.organizations ? ["organizations only"] : []),
        ...(change.lockout ? ["can lock people out"] : []),
      ];
      push(`${i + 1}. ${names.join(" and ")} (${marks.join(", ")})`);
    });
  }

  if (result.covered.length) push("", "## Checklist");
  for (const product of result.covered) {
    push("", `### ${name(product)}`, "");
    settings.forEach((s, i) => {
      if (s.product !== product) return;
      const t = texts.settings[i]!;
      push(`- [ ] ${oneLine(t.name)}`);
      const advice = t.adviceFrom === "ours" ? "Our recommendation" : t.adviceFrom === "checker" ? t.adviceLabel! : t.adviceFrom === "vendor" ? "The vendor's recommendation" : "US government recommendation";
      const detail: [string, string | null][] = [
        [advice, t.recommended],
        ["Plan", t.planNote],
        ["Who can change it", t.who],
        ["Existing access", t.existing],
        ["Could break", t.couldBreak],
        ["Can lock people out", t.lockout],
        ["Way back", t.wayBack],
        ["How to check", t.check],
      ];
      for (const [label, value] of detail) if (value) push(`  - ${label}: ${oneLine(value)}`);
      if (s.audience === "organizations") push("  - For organizations only");
    });
  }

  if (result.uncovered.length) {
    push("", "## Products that aren't covered", "");
    for (const p of result.uncovered) push(`- ${name(p)}: ${STATUS[products[p]!.status === "covered" ? "not-yet" : products[p]!.status]}`);
  }
  return `${out.join("\n")}\n`;
}
