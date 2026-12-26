/** The results, in the order of SPEC.md section 5. Closed parts are built when opened. */
import type { Analysis, Change, Line, SmallerRef, Step } from "../../../lib/engine.ts";
import type { Model, Texts, Way } from "../../../lib/model.ts";
import { ifWay, OUT_OF_REACH, shortName, STAFF_NOTE, WAY_LABEL } from "../../../lib/words.ts";
import { wordsIn } from "../../lib/glossary.ts";
import { count, EFFECT_TEXT, RANKING_RULE, statusText } from "../../lib/words.ts";
import { goTo } from "../common.ts";
import { h } from "./dom.ts";

export interface Context {
  model: Model;
  texts: Texts;
  settingIds: string[];
}

export interface Rendered {
  element: DocumentFragment;
  /** Builds and opens everything, for printing. Returns a function that closes it again. */
  openAll(): () => void;
}

const WORD = { full: "still reached", smaller: "smaller", gone: "out of reach" } as const;

export function render({ model, texts, settingIds }: Context, result: Analysis, opened: Map<string, boolean>): Rendered {
  const { products, things, settings, links } = model;
  const name = (p: number) => shortName(products[p]!.name);
  const text = (t: number) => texts.things[t]!.text;
  const out = document.createDocumentFragment();
  const parts: { isOpen(): boolean; set(open: boolean): void }[] = [];
  let ids = 0;
  // With hundreds of products the page shows the first ones at once and builds the rest right after.
  const todo: (() => void)[] = [];
  let done = 0;
  const run = (until: number) => {
    while (done < Math.min(until, todo.length)) todo[done++]!();
  };
  /** Adds the parts for these products to a box: the first at once, the rest later. */
  function inTurns(box: HTMLElement, products: number[], make: (p: number) => Node) {
    const FIRST = 15;
    box.append(...products.slice(0, FIRST).map(make));
    for (let at = FIRST; at < products.length; at += 40) todo.push(() => box.append(...products.slice(at, at + 40).map(make)));
  }

  /** A heading with a button that opens a part, built the first time. */
  function part(level: "h3" | "h4", key: string, title: string, note: string, openFirst: boolean, build: () => Node[]) {
    const body = h("div", { class: "part-body", id: `part-${++ids}`, hidden: true });
    const button = h("button", { type: "button", "aria-expanded": "false", "aria-controls": body.id }, h("span", { class: "part-title" }, title), " ", h("span", { class: "part-note" }, note));
    let built = false;
    const set = (open: boolean) => {
      if (open && !built) {
        body.append(...build());
        built = true;
      }
      body.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
    };
    button.addEventListener("click", () => {
      set(!!body.hidden);
      opened.set(key, !body.hidden);
    });
    set(opened.get(key) ?? openFirst);
    parts.push({ isOpen: () => !body.hidden, set });
    return h("section", { class: "part", "data-part-key": key }, h(level, {}, button), body);
  }

  const uncovered = result.uncovered.length;
  if (uncovered) {
    const all = result.chosen.length;
    out.append(h("div", { class: "notice" }, h("p", {}, h("strong", {}, `${uncovered} of your ${count(all, "product")} ${uncovered === 1 ? "isn't" : "aren't"} covered, so this list is incomplete.`), " They are named at the end.")));
  }
  out.append(h("p", {}, "We don't know your settings. “Before” is what the vendor sets up for you, “after” is with every change below in place. Connections between products count only if you connected them. A line is one thing somebody could do. ", OUT_OF_REACH));
  if (result.covered.length) {
    out.append(h("p", {}, h("button", { type: "button", class: "quiet", click: () => goTo("entry") }, "Go to what to do first")));
  }
  if (result.unlinkedPairs) {
    out.append(h("p", { class: "small" }, `${count(result.unlinkedPairs, "pair")} of your products: connections not covered. That doesn't mean there are none.`));
  }

  const covered = result.covered;
  const chosenSettings = settings.flatMap((s, i) => (covered.includes(s.product) ? [i] : []));
  if (covered.length) {
    const fill = () => {
      const mine = new Set(covered);
      const linkIn = links.flatMap((l, i) => (mine.has(l.to) && l.from.some((p) => result.chosen.includes(p)) ? [i] : []));
      const words = wordsIn(
        [
          "compromised",
          ...things.flatMap((t, i) => (mine.has(t.product) ? [text(i), texts.things[i]!.whenNote ?? ""] : [])),
          ...chosenSettings.flatMap((i) => [texts.settings[i]!.name, texts.settings[i]!.recommended, texts.settings[i]!.couldBreak, texts.settings[i]!.existing]),
          ...linkIn.flatMap((i) => [texts.links[i]!.before, texts.links[i]!.after]),
        ].join(" "),
      );
      glossary.append(h("dl", {}, words.map(([term, meaning]) => h("div", {}, h("dt", {}, term), h("dd", {}, meaning)))));
    };
    const glossary = h("details", { class: "words" }, h("summary", {}, "What the technical words mean"));
    let filled = false;
    const set = (open: boolean) => {
      if (open && !filled) {
        filled = true;
        fill();
      }
      glossary.open = open;
    };
    glossary.addEventListener("toggle", () => glossary.open && set(true));
    // With many products this takes a moment, so it waits to be opened.
    // Closed on a phone too, where it would push the results far down.
    set(covered.length <= 20 && matchMedia("(min-width: 40rem)").matches);
    parts.push({ isOpen: () => glossary.open, set });
    out.append(glossary);
  }

  const pathText = (path: Step[]) =>
    `${path.map((s, i) => `${i ? "then through" : "Through"} ${name(things[s.via]!.product)}, with “${text(s.via)}”`).join(", ")}.`;

  const stays = (ref: SmallerRef) => ("setting" in ref ? texts.settings[ref.setting]!.limits[ref.limit] : texts.links[ref.link]!.cuts[ref.cut]![ref.limit]);

  function line(l: Line) {
    const thing = things[l.thing]!;
    const note = texts.things[l.thing]!.whenNote;
    const otherWay = l.afterPath && l.afterPath.map((s) => s.link).join() !== l.path.map((s) => s.link).join();
    return h(
      "li",
      { "data-state": l.after },
      h("span", { class: "mark", "aria-hidden": "true" }),
      h(
        "div",
        {},
        h("p", { class: "thing" }, `${name(thing.product)}: ${text(l.thing)}`, thing.whole ? [" ", h("span", { class: "tag" }, "Whole account")] : null),
        note ? h("p", { class: "small" }, note) : null,
        l.path.length ? h("p", { class: "small" }, pathText(l.path)) : null,
        h("p", { class: "state" }, "Before: reached. After every change: ", h("strong", {}, WORD[l.after]), "."),
        [...new Set(l.smaller.map(stays))].map((s) => (s ? h("p", { class: "small" }, `What stays: ${s}`) : null)),
        otherWay ? h("p", { class: "small" }, l.afterPath!.length ? `After the changes it is still reached this way: ${pathText(l.afterPath!)}` : "After the changes it is still reached directly.") : null,
        l.paidOnly ? h("p", { class: "small" }, h("span", { class: "tag" }, "Paid plan"), " Without paid changes, more of this stays.") : null,
      ),
    );
  }

  const lines = (list: Line[]) => (list.length ? h("ul", { class: "lines" }, list.map(line)) : null);

  const sentences = (link: number) => {
    const t = texts.links[link]!;
    return [h("p", {}, h("strong", {}, "Before: "), t.before), h("p", {}, h("strong", {}, "After: "), t.after)];
  };

  function wayList(product: number, way: Way, before: number, after: number, smaller: number): Node {
    const found = result.details(product, way);
    const own = found.lines.filter((l) => !l.path.length);
    const through = new Map<number, Line[]>();
    for (const l of found.lines) {
      const last = l.path.at(-1);
      if (!last) continue;
      const group = through.get(last.link);
      if (group) group.push(l);
      else through.set(last.link, [l]);
    }
    const label = WAY_LABEL[way];
    const connection = (link: number, group: Line[]) =>
      h(
        "div",
        { class: "connection" },
        h("h5", {}, `If you connected them: ${name(things[group[0]!.path.at(-1)!.via]!.product)} to ${name(links[link]!.to)}`),
        sentences(link),
        lines(group),
      );
    // With hundreds of products one list has thousands of lines, so a long one comes in two steps.
    const FIRST = 40;
    const groups = [...through];
    const body = h("div", {}, lines(own.slice(0, FIRST)));
    let used = Math.min(own.length, FIRST);
    let next = 0;
    while (next < groups.length && used < FIRST) {
      const [link, group] = groups[next++]!;
      body.append(connection(link, group));
      used += group.length;
    }
    let more: HTMLElement | null = null;
    if (own.length > FIRST || next < groups.length) {
      const button = h("button", { type: "button", class: "quiet" }, `Show all ${found.lines.length} lines`);
      const rest = (more = h("p", {}, button));
      let all = false;
      const set = (open: boolean) => {
        if (!open || all) return;
        all = true;
        body.firstElementChild?.matches("ul") && body.firstElementChild.append(...own.slice(FIRST).map(line));
        body.append(...groups.slice(next).map(([link, group]) => connection(link, group)));
        rest.remove();
      };
      button.addEventListener("click", () => {
        set(true);
        body.tabIndex = -1;
        body.focus({ preventScroll: true });
      });
      parts.push({ isOpen: () => all, set });
    }
    return h(
      "section",
      { class: "way" },
      h("h4", {}, ifWay(way)),
      h("p", { class: "answer" }, `After every change, ${label} still reaches ${after} of ${count(before, "line")}${smaller ? `, ${smaller} of them smaller` : ""}.`),
      way === "staff" ? h("p", { class: "small" }, STAFF_NOTE) : null,
      // The same count as squares. Too many to read beyond a few rows.
      found.lines.length <= 200 ? h("p", { class: "strip", "aria-hidden": "true" }, found.lines.map((l) => h("i", { "data-state": l.after }))) : null,
      body,
      more,
      found.notes.map((n) =>
        h(
          "div",
          { class: "connection" },
          h("h5", {}, `If you connected them: ${name(things[n.path.at(-1)!.via]!.product)} to ${name(links[n.link]!.to)}, which isn't covered`),
          h("p", { class: "small" }, pathText(n.path)),
          sentences(n.link),
          h("p", {}, "What follows from there isn't covered."),
        ),
      ),
    );
  }

  const byProduct = new Map(covered.map((p) => [p, [] as Analysis["lists"]]));
  for (const l of result.lists) byProduct.get(l.product)!.push(l);
  const standalone = new Map<number, number[]>();
  for (const l of result.standalone) {
    const to = links[l]!.to;
    const found = standalone.get(to);
    if (found) found.push(l);
    else standalone.set(to, [l]);
  }
  const productBox = h("div", {});
  out.append(productBox);
  inTurns(productBox, covered, (p) => {
    const lists = byProduct.get(p)!;
    const note = lists.map((l) => `${WAY_LABEL[l.way]}: ${l.before} before, ${l.after} after`).join("; ");
    const open = texts.products[p]?.leavesOpen;
    return part("h3", `p${p}`, name(p), note, covered.length <= 3, () => [
        ...(open ? [h("div", { class: "notice" }, h("p", {}, "Built from files the vendor publishes under an open license, not from its documentation."), h("p", {}, `Left open: ${open}`))] : []),
        ...lists.map((l) => wayList(p, l.way, l.before, l.after, l.smaller)),
        ...(standalone.get(p) ?? []).map((l) => {
          const from = links[l]!.from.filter((f) => result.uncovered.includes(f)).map(name).join(" or ");
          return h("div", { class: "connection" }, h("h5", {}, `If you connected them: ${from}, which isn't covered, to ${name(p)}`), sentences(l));
        }),
    ]);
  });

  const href = (s: number) => `/products/${products[settings[s]!.product]!.id}#${settingIds[s]!.split("/")[1]}`;
  const planMark = (s: number) => (settings[s]!.plan === "none" ? null : settings[s]!.plan === "paid" ? "Needs a paid plan" : "Paid plan for private projects");

  function card(s: number) {
    const t = texts.settings[s]!;
    const setting = settings[s]!;
    const advice = t.adviceFrom === "ours" ? "Our recommendation" : t.adviceFrom === "checker" ? t.adviceLabel! : t.adviceFrom === "vendor" ? "The vendor's recommendation" : "US government recommendation";
    const rows: [string, string][] = [
      [advice, t.recommended],
      ["What it does", `${EFFECT_TEXT[setting.effect]}.`],
      ["Plan", `${t.planNote}${planMark(s) ? ` (${planMark(s)!.toLowerCase()})` : ""}`],
      ["Who can change it", `${t.who}${setting.audience === "organizations" ? " (organizations only)" : ""}`],
      ["Does it affect what exists?", t.existing],
      ["What it could break", t.couldBreak],
      ["Can it lock people out?", t.lockout ?? "We recorded no way it locks people out."],
      ["Way back", t.wayBack],
      ["How to check it", t.check],
    ];
    return h(
      "div",
      { class: "card setting" },
      h("h5", {}, t.name),
      h("dl", {}, rows.map(([label, value]) => [h("dt", {}, label), h("dd", {}, value)])),
      h("p", {}, h("a", { href: href(s) }, "Source and exact words", h("span", { class: "sr-only" }, ` for: ${t.name}`))),
    );
  }

  /** The names of settings, and a button that shows their cards. */
  function withDetails(which: number[], under: Node | null = null): Node[] {
    const names = which.map((s) => `${name(settings[s]!.product)}: ${texts.settings[s]!.name}`).join(" and ");
    const more = h("div", { hidden: true, id: `part-${++ids}` });
    const button = h("button", { type: "button", class: "quiet", "aria-expanded": "false", "aria-controls": more.id }, "Show details", h("span", { class: "sr-only" }, ` of: ${names}`));
    button.addEventListener("click", () => {
      if (!more.firstChild) more.append(...which.map(card));
      more.hidden = !more.hidden;
      button.setAttribute("aria-expanded", String(!more.hidden));
    });
    return [h("p", { class: "thing" }, names), ...(under ? [under] : []), button, more];
  }

  const entry = chosenSettings.filter((s) => settings[s]!.effect === "entry");
  const entryList = h("ul", { class: "entries" });
  if (covered.length) {
    out.append(
      h("h3", { class: "section", id: "entry" }, "Making it harder to get in"),
      h(
        "p",
        {},
        "A second sign-in step (a code or key besides the password) or one company login rarely shortens these lists, but it makes getting in harder. ",
        entry.length
          ? `Your products have ${count(entry.length, "setting")} for this:`
          : "None is listed for these products.",
      ),
      entryList,
    );
    const items = (from: number, to?: number) => entry.slice(from, to).map((s) => h("li", {}, ...withDetails([s])));
    todo.push(() => entryList.append(...items(0, 10)));
    if (entry.length > 10) {
      let done = false;
      const more = h("p", {});
      const showAll = () => {
        if (done) return;
        done = true;
        entryList.append(...items(10));
        more.remove();
      };
      more.append(h("button", { type: "button", class: "quiet", click: () => { showAll(); entryList.children[10]?.querySelector("button")?.focus(); } }, `Show all ${entry.length} settings`));
      out.append(more);
      parts.push({ isOpen: () => done, set: (open) => open && showAll() });
    }
  }

  function change(c: Change) {
    const marks = [
      c.whole ? `${count(c.whole, "line")} about a whole account` : "",
      c.removed ? `${count(c.removed, "line")} removed` : "",
      c.smaller ? `${count(c.smaller, "line")} smaller` : "",
    ].filter(Boolean);
    const flags = [...new Set(c.settings.map(planMark)), c.organizations ? "Organizations only" : null, c.lockout ? "Can lock people out" : null].filter((f): f is string => !!f);
    return h("li", {}, ...withDetails(c.settings, h("p", { class: "small" }, `${marks.join(", ")}.`, flags.map((f) => [" ", h("span", { class: "tag" }, f)]))));
  }

  /** The slowest part, so it comes after the first paint. */
  const rankingBox = h("div", {});
  function drawRanking() {
    rankingBox.replaceChildren();
    if (!result.ranking.length) return;
    const many = result.ranking.length > 10;
    const list = h("ol", { class: "ranking" }, result.ranking.slice(0, 10).map(change));
    rankingBox.append(h("h3", { class: "section" }, many ? "The ten changes that cut the most" : "The changes that cut the most"), h("p", { class: "small" }, RANKING_RULE), list);
    if (many) {
      let done = false;
      const more = h("p", {});
      const showAll = () => {
        if (done) return;
        done = true;
        list.append(...result.ranking.slice(10).map(change));
        more.remove();
      };
      more.append(
        h("button", { type: "button", class: "quiet", click: () => { showAll(); list.children[10]?.querySelector("button")?.focus(); } }, `Show all ${result.ranking.length} changes`),
      );
      rankingBox.append(more);
      // Printing needs them all.
      parts.push({ isOpen: () => done, set: (open) => open && showAll() });
    }
  }
  if (covered.length) {
    rankingBox.append(h("p", { class: "small", role: "status" }, "Working out which changes cut the most…"));
    out.append(rankingBox);
    todo.push(drawRanking);
  }

  if (covered.length) {
    out.append(h("h3", { class: "section" }, "Checklist, by product"), h("p", { class: "small" }, "Opening a product's page is an ordinary page request, so the server sees which page you open."));
    const bySettings = new Map(covered.map((p) => [p, [] as number[]]));
    for (const s of chosenSettings) bySettings.get(settings[s]!.product)!.push(s);
    const checklist = h("div", {});
    out.append(checklist);
    inTurns(checklist, covered, (p) => {
      const own = bySettings.get(p)!;
      return part("h4", `c${p}`, name(p), count(own.length, "setting"), false, () => own.map(card));
    });
  }

  if (uncovered) {
    out.append(
      h("h3", { class: "section" }, "Products that aren't covered"),
      h("ul", { class: "all" }, result.uncovered.map((p) => h("li", {}, h("span", {}, name(p)), h("span", { class: "status" }, statusText(products[p]!))))),
    );
  }

  // One piece after each paint, so that the page stays usable.
  const next = () => {
    if (done >= todo.length || !productBox.isConnected) return;
    run(done + 1);
    requestAnimationFrame(() => setTimeout(next));
  };
  requestAnimationFrame(() => setTimeout(next));

  return {
    element: out,
    openAll() {
      run(Infinity);
      const was: boolean[] = [];
      // Opening a part can add more, so the length is read each time.
      for (let i = 0; i < parts.length; i++) {
        was[i] = parts[i]!.isOpen();
        parts[i]!.set(true);
      }
      return () => was.forEach((open, i) => parts[i]!.set(open));
    },
  };
}
