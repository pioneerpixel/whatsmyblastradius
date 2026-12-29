/** "Do these first" (SPEC.md section 4), and what the lines of the results say. Pure. */
import type { Analysis, Change, Line, Step } from "./engine.ts";
import { sameChange, type Model, type Texts } from "./model.ts";
import { CUT_OFF, ifLinks, linkPhrase, shortName } from "./words.ts";

export type FirstStep =
  /** One line for all settings that protect the sign-in: the ways back, then what makes getting in harder. */
  | { kind: "sign-in"; settings: number[] }
  /** `someSetups`: it changes nothing of its own products that everybody has. */
  | { kind: "change"; change: Change; someSetups: boolean };

const LINES = 5;

/** Rule 1: the ways back, then what makes getting in harder without a paid plan. */
function signInSettings({ settings }: Model, analysis: Analysis): number[] {
  const { main } = sameChange(settings, new Set(analysis.covered));
  const own = analysis.covered.flatMap((p) => settings.flatMap((s, i) => (s.product === p && main(i) === i ? [i] : [])));
  const entry = own.filter((i) => settings[i]!.effect === "entry" && settings[i]!.plan === "none");
  return entry.length ? [...own.filter((i) => settings[i]!.effect === "recovery"), ...entry] : [];
}

/** Rule 2: the ranking, first what changes a thing that everybody has. */
function rankedChanges({ settings, things }: Model, analysis: Analysis) {
  const same = sameChange(settings, new Set(analysis.covered));
  // The things of their own products that these settings change when switched on together.
  const changes = (members: number[]) =>
    same.all(members).flatMap((s) => settings[s]!.limits.filter((l) => l.with.every((other) => members.includes(same.main(other)))).map((l) => l.thing));
  const ranked = analysis.ranking
    .filter((c) => !c.settings.every((s) => settings[s]!.effect === "entry"))
    .map((change) => {
      const own = changes(change.settings);
      return { change, things: own, someSetups: !own.some((t) => things[t]!.when === "default") };
    });
  return [...ranked.filter((c) => !c.someSetups), ...ranked.filter((c) => c.someSetups)];
}

export function firstSteps(model: Model, analysis: Analysis): FirstStep[] {
  const signIn = signInSettings(model, analysis);
  const out: FirstStep[] = signIn.length ? [{ kind: "sign-in", settings: signIn }] : [];
  const used = new Set(signIn);
  const changed = new Set<number>();
  for (const { change, things, someSetups } of rankedChanges(model, analysis)) {
    if (out.length === LINES) break;
    if (change.settings.some((s) => used.has(s))) continue;
    if (things.length && things.every((t) => changed.has(t))) continue;
    for (const s of change.settings) used.add(s);
    for (const t of things) changed.add(t);
    out.push({ kind: "change", change, someSetups });
  }
  return out;
}

/** Every setting of the chosen products, in the same order: the sign-in, the ranking, the rest. */
export const settingOrder = (model: Model, analysis: Analysis): number[] => {
  const chosen = new Set(analysis.covered);
  // Each product lists its own setting of a shared change, at the place of the shared entry.
  const { all } = sameChange(model.settings, chosen);
  return [
    ...new Set([
      ...all(signInSettings(model, analysis)),
      ...rankedChanges(model, analysis).flatMap((c) => all(c.change.settings)),
      ...model.settings.flatMap((s, i) => (chosen.has(s.product) ? [i] : [])),
    ]),
  ];
};

/** The marks on the line of a setting, or of settings that only work together. */
export function settingMarks({ settings }: Model): (ids: number[]) => string[] {
  // Where every setting is for organizations, the mark tells nothing. The tile says who the product is for.
  const mixed = new Set(settings.filter((s) => s.audience === "everyone").map((s) => s.product));
  return (ids) => {
    const some = ids.map((i) => settings[i]!);
    return [
      ...(some.some((s) => s.lockout) ? [CUT_OFF] : []),
      ...(some.some((s) => s.plan === "paid") ? ["Paid plan"] : []),
      ...(some.some((s) => s.plan === "paid-for-private") ? ["Paid plan for private projects"] : []),
      ...(some.some((s) => s.audience === "organizations" && mixed.has(s.product)) ? ["Organizations only"] : []),
    ];
  };
}

/** Not everybody has this thing, or what somebody needs to get to it. */
export const inSomeSetups = ({ things }: Model, line: Line): boolean => [line.thing, ...line.path.map((s) => s.via)].some((t) => things[t]!.when !== "default");

/** The products that the sign-in line names, in the order of the analysis. */
export function signInNames(model: Model, analysis: Analysis, settings: number[]): string[] {
  const { all } = sameChange(model.settings, new Set(analysis.covered));
  const named = new Set(all(settings).map((s) => model.settings[s]!.product));
  return analysis.covered.filter((p) => named.has(p)).map((p) => shortName(model.products[p]!.name));
}

export interface LinkGroup {
  /** "If GitHub uses a Google Workspace mailbox", or "Through GitHub, if it is connected to AWS". */
  title: string;
  links: { link: number; phrase: string }[];
  lines: Line[];
}

/**
 * The lines of one list that are reached through links, by the last link of the path. A group
 * names every other link too that is open before any change and gives at least one of its lines.
 * Groups with the same title are one.
 */
export function linkGroups(model: Model, lines: Line[]): LinkGroup[] {
  const { products, things, links } = model;
  const name = (p: number) => shortName(products[p]!.name);
  const reached = new Set(lines.map((l) => l.thing));
  const into = new Map<number, number[]>();
  links.forEach((l, i) => {
    const same = into.get(l.to);
    if (same) same.push(i);
    else into.set(l.to, [i]);
  });

  const byLink = new Map<number, Line[]>();
  for (const line of lines) {
    const last = line.path.at(-1);
    if (last) byLink.set(last.link, [...(byLink.get(last.link) ?? []), line]);
  }
  const groups = new Map<string, LinkGroup>();
  for (const [link, own] of byLink) {
    const through = own[0]!.path.map((s) => things[s.via]!.product);
    const from = through.at(-1)!;
    const { to } = links[link]!;
    const given = new Set(own.map((l) => l.thing));
    const chain = through.length > 1;
    const direct = [{ link, phrase: linkPhrase(links[link]!.type, chain ? null : name(from), name(to)) }];
    for (const i of into.get(to)!) {
      const other = links[i]!;
      if (i === link || !other.gives.some((t) => given.has(t))) continue;
      const open = other.needs.filter((t) => reached.has(t)).map((t) => things[t]!.product);
      if (!open.length) continue;
      const near = open.includes(from);
      direct.push({ link: i, phrase: linkPhrase(other.type, near && chain ? null : name(near ? from : open[0]!), name(to)) });
    }
    const phrases = ifLinks(direct.map((d) => d.phrase));
    const title = chain ? `Through ${through.slice(1).map(name).join(", then ")}, i${phrases.slice(1)}` : phrases;
    const same = groups.get(title);
    if (same) {
      same.lines.push(...own);
      same.links.push(...direct.filter((d) => !same.links.some((x) => x.link === d.link)));
    } else groups.set(title, { title, links: direct, lines: own });
  }
  return [...groups.values()];
}

/** Every step on the way to a line: how the products are connected, and what the attacker uses there. */
export function pathText(model: Model, texts: Texts, path: Step[]): string {
  const name = (p: number) => shortName(model.products[p]!.name);
  const steps = path.map(({ link, via }) => {
    const { type, to } = model.links[link]!;
    return `if ${linkPhrase(type, name(model.things[via]!.product), name(to))}, with “${texts.things[via]!.text}”`;
  });
  return `I${steps.join("; then ").slice(1)}.`;
}

/** Null if the way in stays the same after every change. */
export function otherWay(model: Model, texts: Texts, line: Line): string | null {
  const ids = (path: Step[]) => path.map((s) => s.link).join();
  if (!line.afterPath || ids(line.afterPath) === ids(line.path)) return null;
  return line.afterPath.length ? `After the changes it is still reached this way: ${pathText(model, texts, line.afterPath)}` : "After the changes it is still reached directly.";
}
