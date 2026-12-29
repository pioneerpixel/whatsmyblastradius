/**
 * What the engine takes: the data with every ID turned into a position. Things,
 * settings and links are sorted by their full ID, so a lower number is an ID
 * that sorts first. Pure, so it can run in the browser.
 */
import type { Loaded } from "./load.ts";
import type { Category, Link, Setting, Thing } from "./schema.ts";

export const WAYS = ["login", "key", "app", "staff"] as const;
export type Way = Thing["way"];

export interface ModelProduct {
  id: string;
  code: string;
  name: string;
  otherNames: string[];
  vendor: string;
  /** Position in categories. */
  category: number;
  whoFor: string | null;
}

export interface ModelThing {
  product: number;
  way: Way;
  whole: boolean;
  when: Thing["when"];
  restores: number[];
}

export interface Limit {
  thing: number;
  removed: boolean;
}

export interface ModelSetting {
  product: number;
  effect: Setting["effect"];
  plan: Setting["plan"]["needs"];
  audience: Setting["audience"];
  lockout: boolean;
  limits: (Limit & { with: number[] })[];
  /** The setting that is the same change. Only there if its product is covered. */
  sameAs?: number;
}

export interface ModelLink {
  from: number[];
  to: number;
  type: Link["type"];
  needs: number[];
  gives: number[];
  cuts: { settings: number[]; limits: Limit[] }[];
}

export interface Model {
  products: ModelProduct[];
  categories: Category[];
  things: ModelThing[];
  settings: ModelSetting[];
  links: ModelLink[];
}

export interface ProductText {
  compromised: string | null;
  namesNote: string | null;
  leavesOpen: string | null;
}

export interface ThingText {
  text: string;
  whenNote: string | null;
}

export interface SettingText {
  name: string;
  recommended: string;
  adviceFrom: Setting["advice_from"];
  adviceLabel: string | null;
  planNote: string;
  who: string;
  couldBreak: string;
  lockout: string | null;
  wayBack: string;
  check: string;
  existing: string;
  default: string;
  /** Which of lockout, could_break, way_back, existing and check are our reading. */
  ours: string[];
  /** What stays, for each limit in the model. Null if the thing is removed. */
  limits: (string | null)[];
}

export interface LinkText {
  before: string;
  after: string;
  /** What stays, for each limit of each cut. */
  cuts: (string | null)[][];
}

/** Same order as the model. */
export interface Texts {
  products: ProductText[];
  things: ThingText[];
  settings: SettingText[];
  links: LinkText[];
}

const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Two settings that are one change count and show as one if both products are chosen: under the
 * one that `sameAs` points to. `main` gives that one, `all` every setting that the entries stand for.
 */
export function sameChange(settings: ModelSetting[], chosen: ReadonlySet<number>) {
  const counts = (s: number) => chosen.has(settings[s]!.product);
  const main = (s: number): number => {
    const other = settings[s]!.sameAs;
    return other !== undefined && counts(s) && counts(other) ? other : s;
  };
  const twins = new Map<number, number[]>();
  settings.forEach((_, s) => {
    const m = main(s);
    if (m !== s) twins.set(m, [...(twins.get(m) ?? []), s]);
  });
  return { main, all: (mains: number[]) => mains.flatMap((m) => [m, ...(twins.get(m) ?? [])]) };
}

/**
 * The site shows covered products only: the others are left out of the list, and so are the
 * group members and the links that need them.
 */
export function coveredOnly(data: Loaded): Loaded {
  const list = data.list.filter((p) => p.status === "covered");
  const covered = new Set(list.map((p) => p.id));
  const products = data.products.map((p) => ({
    ...p,
    links: p.links.flatMap((l) => {
      const from = [l.from].flat().filter((id) => covered.has(id));
      return covered.has(l.to) && from.length ? [{ ...l, from }] : [];
    }),
  }));
  return { list, categories: data.categories, products };
}

export function buildModel(all: Loaded): { model: Model; texts: Texts; ids: { things: string[]; settings: string[]; links: string[] } } {
  const data = coveredOnly(all);
  const productAt = new Map(data.list.map((p, i) => [p.id, i]));
  const categoryAt = new Map(data.categories.map((c, i) => [c.id, i]));
  const things = data.products.flatMap((p) => p.info.things.map((t) => ({ id: `${p.id}/${t.id}`, owner: p.id, t }))).sort(byId);
  const settings = data.products.flatMap((p) => p.settings.map((s) => ({ id: `${p.id}/${s.id}`, owner: p.id, s }))).sort(byId);
  const links = data.products.flatMap((p) => p.links.map((l) => ({ id: `${p.id}/${l.id}`, l }))).sort(byId);
  const positions = (items: { id: string }[]) => new Map(items.map((item, i) => [item.id, i]));
  const thingAt = positions(things);
  const settingAt = positions(settings);
  const smaller = (to: "removed" | { smaller: string }) => (to === "removed" ? null : to.smaller);

  const model: Model = {
    products: data.list.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      otherNames: p.other_names,
      vendor: p.vendor,
      category: categoryAt.get(p.category)!,
      whoFor: p.who_for ?? null,
    })),
    categories: data.categories,
    things: things.map(({ owner, t }) => ({
      product: productAt.get(owner)!,
      way: t.way,
      whole: t.whole ?? false,
      when: t.when,
      restores: (t.restores ?? []).map((id) => thingAt.get(`${owner}/${id}`)!),
    })),
    settings: settings.map(({ owner, s }) => ({
      product: productAt.get(owner)!,
      effect: s.effect,
      plan: s.plan.needs,
      audience: s.audience,
      lockout: s.lockout !== null,
      limits: s.limits.map((l) => ({
        thing: thingAt.get(`${owner}/${l.thing}`)!,
        removed: l.to === "removed",
        with: (l.with ?? []).map((id) => settingAt.get(`${owner}/${id}`)!),
      })),
      ...(s.same_as && settingAt.has(s.same_as) ? { sameAs: settingAt.get(s.same_as)! } : {}),
    })),
    links: links.map(({ l }) => ({
      from: [l.from].flat().map((id) => productAt.get(id)!),
      to: productAt.get(l.to)!,
      type: l.type,
      needs: l.needs.map((id) => thingAt.get(id)!),
      gives: l.gives.map((id) => thingAt.get(id)!),
      cuts: l.cuts.map((c) => ({
        settings: c.settings.map((id) => settingAt.get(id)!),
        limits: c.limits.map((x) => ({ thing: thingAt.get(x.thing)!, removed: x.to === "removed" })),
      })),
    })),
  };

  const info = new Map(data.products.map((p) => [p.id, p.info]));
  const texts: Texts = {
    products: data.list.map((p) => {
      const own = info.get(p.id)!;
      return { compromised: own.compromised ?? null, namesNote: own.names_note ?? null, leavesOpen: own.open_files?.leaves_open ?? null };
    }),
    things: things.map(({ t }) => ({ text: t.text, whenNote: t.when_note ?? null })),
    settings: settings.map(({ s }) => ({
      name: s.name,
      recommended: s.recommended,
      adviceFrom: s.advice_from,
      adviceLabel: s.advice_label ?? null,
      planNote: s.plan.note,
      who: s.who,
      couldBreak: s.could_break,
      lockout: s.lockout,
      wayBack: s.way_back,
      check: s.check,
      existing: s.existing,
      default: s.default,
      ours: s.ours ?? [],
      limits: s.limits.map((l) => smaller(l.to)),
    })),
    links: links.map(({ l }) => ({ before: l.before, after: l.after, cuts: l.cuts.map((c) => c.limits.map((x) => smaller(x.to))) })),
  };

  return { model, texts, ids: { things: things.map((x) => x.id), settings: settings.map((x) => x.id), links: links.map((x) => x.id) } };
}
