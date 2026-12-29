/** The results, in the order of SPEC.md section 5. What is behind a line is built when it is opened. */
import type { Analysis, Line, SmallerRef } from "../../../lib/engine.ts";
import { firstSteps, inSomeSetups, linkGroups, otherWay, pathText, settingMarks, settingOrder, signInNames, type FirstStep, type LinkGroup } from "../../../lib/first.ts";
import type { Model, Texts, Way } from "../../../lib/model.ts";
import {
  ALWAYS_SAID,
  CUT_OFF,
  ifLinks,
  PAID_LINE,
  REACH_INTRO,
  shortName,
  signInTitle,
  SOME_SETUPS,
  STAFF_NOTE,
  STATE_WORD,
  WAY_LABEL,
} from "../../../lib/words.ts";
import { count, settingRows } from "../../lib/words.ts";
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

/** With more products than this the ranking takes a moment, so it comes after the first paint. */
const AT_ONCE = 24;

interface Part {
  isOpen(): boolean;
  set(open: boolean): void;
}

export function render({ model, texts, settingIds }: Context, result: Analysis, opened: Map<string, boolean>): Rendered {
  const { products, categories, things, settings } = model;
  const name = (p: number) => shortName(products[p]!.name);
  const out = document.createDocumentFragment();
  const parts: Part[] = [];
  // With hundreds of products the page shows the first ones at once and builds the rest right after.
  const todo: (() => void)[] = [];
  let done = 0;
  const run = (until: number) => {
    while (done < Math.min(until, todo.length)) todo[done++]!();
  };
  /** Adds the parts for these products to a box: the first at once, the rest later. */
  function inTurns(box: HTMLElement, make: (p: number) => Node) {
    const FIRST = 15;
    box.append(...result.covered.slice(0, FIRST).map(make));
    for (let at = FIRST; at < result.covered.length; at += 40) todo.push(() => box.append(...result.covered.slice(at, at + 40).map(make)));
  }

  const marksOf = settingMarks(model);
  const tags = (marks: string[]) => marks.map((m) => [" ", h("span", { class: m === CUT_OFF ? "tag cut" : "tag" }, m)]);

  /** A line that opens. It stays as the visitor left it when the picks change. */
  function row(key: string, summary: Node[], build: () => Node[], { openFirst = false, kind = "", print = true } = {}) {
    const body = h("div", { class: "body" });
    const head = h("summary", {}, summary);
    const details = h("details", { class: `row ${kind}` }, head, body);
    const fill = () => {
      if (!body.firstChild) body.append(...build());
    };
    const set = (open: boolean) => {
      if (open) fill();
      details.open = open;
    };
    head.addEventListener("click", () => {
      if (!details.open) fill();
      opened.set(key, !details.open);
    });
    details.addEventListener("toggle", () => details.open && fill());
    set(opened.get(key) ?? openFirst);
    if (print) parts.push({ isOpen: () => details.open, set });
    return details;
  }

  const text = (...children: Parameters<typeof h>[2][]) => h("span", { class: "text" }, ...children);
  const list = (items: Node[]) => h("ul", { class: "rows" }, items);

  /* A setting */

  const settingName = (s: number) => texts.settings[s]!.name;
  const named = (s: number) => [h("span", { class: "who" }, `${name(settings[s]!.product)}: `), settingName(s)];

  function settingBody(s: number): Node[] {
    const together = [...new Set(settings[s]!.limits.flatMap((l) => l.with))].map((x) => `${settingName(x)}${settings[x]!.lockout ? ` (${CUT_OFF.toLowerCase()})` : ""}`);
    const href = `/products/${products[settings[s]!.product]!.id}#${settingIds[s]!.split("/")[1]}`;
    return [
      h(
        "dl",
        {},
        settingRows(texts.settings[s]!, together).map(([label, value]) => h("div", label === CUT_OFF ? { class: "cut" } : {}, h("dt", {}, label), h("dd", {}, value))),
      ),
      h("p", { class: "source" }, h("a", { href }, "Sources", h("span", { class: "sr-only" }, ` for: ${settingName(s)}`))),
    ];
  }

  /* Do these first */

  function step(found: FirstStep) {
    const ids = found.kind === "sign-in" ? found.settings : found.change.settings;
    const marks = [...marksOf(ids), ...(found.kind === "change" && found.someSetups ? [SOME_SETUPS] : [])];
    if (found.kind === "sign-in" && ids.length > 1) {
      const lines = () => [
        list(ids.map((s) => h("li", {}, row(`first ${s}`, [text(named(s), tags(marksOf([s])))], () => settingBody(s), { print: false })))),
      ];
      const title = signInTitle(signInNames(model, result, ids));
      // Only the first mark: the others stand on the lines behind it.
      return h("li", {}, row("sign-in", [text(title, tags(marks.filter((m) => m === CUT_OFF)))], lines, { kind: "sign-in" }));
    }
    const title = ids.map((s, i) => [i ? " and " : "", named(s)]);
    const body = () => ids.flatMap((s) => (ids.length > 1 ? [h("p", { class: "of" }, named(s)), ...settingBody(s)] : settingBody(s)));
    // Printed as a line: the details stand under "Every setting".
    return h("li", {}, row(`first ${ids}`, [text(title, tags(marks))], body, { print: false }));
  }

  const first = h("div", {});
  const drawFirst = () => first.replaceChildren(h("ol", { class: "rows first" }, firstSteps(model, result).map(step)));
  if (result.covered.length <= AT_ONCE) drawFirst();
  else {
    first.append(h("p", { class: "working", role: "status" }, "Working it out…"));
    todo.push(drawFirst);
  }
  out.append(first, h("p", { class: "small" }, ALWAYS_SAID));

  /* What an attacker could reach */

  const stays = (ref: SmallerRef) => ("setting" in ref ? texts.settings[ref.setting]!.limits[ref.limit] : texts.links[ref.link]!.cuts[ref.cut]![ref.limit]);

  function line(key: string, l: Line) {
    const thing = things[l.thing]!;
    const more = [
      l.path.length ? pathText(model, texts, l.path) : null,
      texts.things[l.thing]!.whenNote,
      ...[...new Set(l.smaller.map(stays))].map((s) => s && `What stays: ${s}`),
      otherWay(model, texts, l),
    ].filter((s): s is string => !!s);
    const marks = [thing.whole ? "Whole account" : "", inSomeSetups(model, l) ? SOME_SETUPS : "", l.paidOnly ? PAID_LINE : ""].filter(Boolean);
    const summary = [
      h("span", { class: "mark", "aria-hidden": "true" }),
      text(texts.things[l.thing]!.text, tags(marks)),
      h("span", { class: "state" }, STATE_WORD[l.after]),
    ];
    return h(
      "li",
      { "data-state": l.after },
      more.length ? row(`${key} ${l.thing}`, summary, () => more.map((s) => h("p", {}, s))) : h("div", { class: "line" }, summary),
    );
  }

  function wayList(product: number, way: Way): Node {
    const key = `${product} ${way}`;
    const found = result.details(product, way).lines;
    const own = found.filter((l) => !l.path.length);
    const connection = ({ title, links, lines }: LinkGroup) => {
      const body = () => [
        ...links.flatMap(({ link, phrase }, i) => [
          links.some((l) => l.phrase !== phrase) && links[i - 1]?.phrase !== phrase ? h("p", { class: "of" }, ifLinks([phrase])) : null,
          h("p", {}, h("strong", {}, "Before: "), texts.links[link]!.before),
          h("p", {}, h("strong", {}, "After: "), texts.links[link]!.after),
        ]).filter((p) => p !== null),
        list(lines.map((l) => line(key, l))),
      ];
      return h("li", {}, row(`${key} link ${links[0]!.link}`, [text(`${title}: ${count(lines.length, "more thing")}`, tags(lines.every((l) => inSomeSetups(model, l)) ? [SOME_SETUPS] : []))], body));
    };

    // With hundreds of products one list has thousands of lines, so a long one comes in two steps.
    const FIRST = 40;
    const groups = linkGroups(model, found);
    const rows = list(own.slice(0, FIRST).map((l) => line(key, l)));
    let used = Math.min(own.length, FIRST);
    let next = 0;
    while (next < groups.length && used < FIRST) {
      used += groups[next]!.lines.length;
      rows.append(connection(groups[next++]!));
    }
    let more: HTMLElement | null = null;
    if (own.length > FIRST || next < groups.length) {
      const button = h("button", { type: "button", class: "quiet" }, `Show all ${found.length} lines`);
      const rest = (more = h("p", {}, button));
      let all = false;
      const set = (open: boolean) => {
        if (!open || all) return;
        all = true;
        rows.append(...own.slice(FIRST).map((l) => line(key, l)), ...groups.slice(next).map(connection));
        rest.remove();
      };
      button.addEventListener("click", () => {
        set(true);
        rows.tabIndex = -1;
        rows.focus({ preventScroll: true });
      });
      parts.push({ isOpen: () => all, set });
    }
    const label = WAY_LABEL[way];
    return h(
      "section",
      { class: "way" },
      h("h4", {}, label[0]!.toUpperCase() + label.slice(1)),
      way === "login" ? h("p", { class: "small" }, texts.products[product]!.compromised ?? categories[products[product]!.category]!.compromised) : null,
      rows,
      more,
    );
  }

  const staff = result.lists.some((l) => l.way === "staff");
  const reach = h("div", { class: "reach" });
  out.append(h("h2", {}, "What an attacker could reach"), h("p", { class: "small" }, REACH_INTRO, staff ? ` ${STAFF_NOTE}` : ""), reach);
  const byProduct = new Map(result.covered.map((p) => [p, [] as Analysis["lists"]]));
  for (const l of result.lists) byProduct.get(l.product)!.push(l);
  inTurns(reach, (p) => {
    const lists = byProduct.get(p)!;
    const open = result.covered.length <= 3;
    const head = lists[0];
    const note = open || !head ? null : [" ", h("span", { class: "note" }, `${WAY_LABEL[head.way]}: ${count(head.before, "thing")}`)];
    const summary = [h("h3", { class: "text" }, name(p), note)];
    const body = () => {
      const left = texts.products[p]!.leavesOpen;
      return [
        ...(left ? [h("div", { class: "notice" }, h("p", {}, "Built from files the vendor publishes under an open license, not from its documentation."), h("p", {}, `Left open: ${left}`))] : []),
        ...lists.map((l) => wayList(p, l.way)),
        h("p", {}, h("a", { href: `/products/${products[p]!.id}#reach` }, "Sources", h("span", { class: "sr-only" }, ` for ${name(p)}`))),
      ];
    };
    return row(`reach ${p}`, summary, body, { openFirst: open, kind: "part" });
  });

  /* Every setting */

  const all = h("div", { class: "every" });
  out.append(h("h2", {}, "Every setting"), all);
  const bySettings = new Map(result.covered.map((p) => [p, [] as number[]]));
  settings.forEach((s, i) => bySettings.get(s.product)?.push(i));
  // The order needs the ranking, so it is only worked out when a part opens.
  let place: Map<number, number> | undefined;
  const inOrder = (own: number[]) => {
    place ??= new Map(settingOrder(model, result).map((s, at) => [s, at]));
    return [...own].sort((a, b) => place!.get(a)! - place!.get(b)!);
  };
  inTurns(all, (p) => {
    const own = bySettings.get(p)!;
    const body = () => [list(inOrder(own).map((s) => h("li", {}, row(`setting ${s}`, [text(settingName(s), tags(marksOf([s])))], () => settingBody(s)))))];
    return row(`settings ${p}`, [h("h3", { class: "text" }, `${name(p)}: ${count(own.length, "setting")}`)], body, { kind: "part" });
  });

  // One piece after each paint, so that the page stays usable.
  const next = () => {
    if (done >= todo.length || !first.isConnected) return;
    run(done + 1);
    requestAnimationFrame(() => setTimeout(next));
  };
  // Not before the first frame is on the screen: the first piece can be the ranking, which takes longest.
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(next)));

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
