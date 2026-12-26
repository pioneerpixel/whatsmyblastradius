/**
 * What the engine takes: the data with every ID turned into a position. Things,
 * settings and links are sorted by their full ID, so a lower number is an ID
 * that sorts first. Pure, so it can run in the browser.
 */
import type { Loaded } from "./load.ts";
import type { Category, Link, ListEntry, Setting, Thing } from "./schema.ts";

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
  class: ListEntry["class"];
  status: ListEntry["status"];
  batch: number | null;
  origin: "docs" | "open-files" | null;
  reason: "forbidden" | "unclear" | null;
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
  /** What stays, for each limit in the model. Null if the thing is removed. */
  limits: (string | null)[];
}

export interface LinkText {
  before: string;
  after: string;
  /** What stays, for each limit of each cut. */
  cuts: (string | null)[][];
}

/** Same order as the model. Null in products for a product that isn't covered. */
export interface Texts {
  products: (ProductText | null)[];
  things: ThingText[];
  settings: SettingText[];
  links: LinkText[];
}

const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export function buildModel(data: Loaded): { model: Model; texts: Texts; ids: { things: string[]; settings: string[]; links: string[] } } {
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
      class: p.class,
      status: p.status,
      batch: p.batch ?? null,
      origin: p.origin ?? null,
      reason: p.reason ?? null,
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

  const covered = new Map(data.products.map((p) => [p.id, p.info]));
  const texts: Texts = {
    products: data.list.map((p) => {
      const info = covered.get(p.id);
      if (!info) return null;
      return { compromised: info.compromised ?? null, namesNote: info.names_note ?? null, leavesOpen: info.open_files?.leaves_open ?? null };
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
      limits: s.limits.map((l) => smaller(l.to)),
    })),
    links: links.map(({ l }) => ({ before: l.before, after: l.after, cuts: l.cuts.map((c) => c.limits.map((x) => smaller(x.to))) })),
  };

  return { model, texts, ids: { things: things.map((x) => x.id), settings: settings.map((x) => x.id), links: links.map((x) => x.id) } };
}
