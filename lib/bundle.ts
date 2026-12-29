/**
 * The two files the browser loads. reach.json has the list and everything the
 * engine needs, with numbers for IDs. texts.json has what the results show.
 * Rows are arrays to keep the files small. No vendor quotes and no "why".
 */
import type { Loaded } from "./load.ts";
import { buildModel, WAYS, type Model, type Texts } from "./model.ts";

const VERSION = 1;

export function makeBundle(data: Loaded): { reach: string; texts: string } {
  const { model: m, texts: t } = buildModel(data);
  const reach = {
    v: VERSION,
    categories: m.categories.map((c) => [c.id, c.name, c.group, c.compromised]),
    products: m.products.map((p) => [p.id, p.code, p.name, p.otherNames, p.vendor, p.category, p.whoFor]),
    things: m.things.map((x) => [x.product, WAYS.indexOf(x.way), x.whole ? 1 : 0, x.when, x.restores]),
    settings: m.settings.map((s) => [
      s.product,
      s.effect,
      s.plan,
      s.audience,
      s.lockout ? 1 : 0,
      s.limits.map((l) => [l.thing, l.removed ? 1 : 0, ...l.with]),
      ...(s.sameAs === undefined ? [] : [s.sameAs]),
    ]),
    links: m.links.map((l) => [
      l.from,
      l.to,
      l.type,
      l.needs,
      l.gives,
      l.cuts.map((c) => [c.settings, c.limits.map((x) => [x.thing, x.removed ? 1 : 0])]),
    ]),
  };
  const texts = {
    v: VERSION,
    products: t.products.map((p) => [p.compromised, p.namesNote, p.leavesOpen]),
    things: t.things.map((x) => [x.text, x.whenNote]),
    settings: t.settings.map((s) => [s.name, s.recommended, s.adviceFrom, s.adviceLabel, s.planNote, s.who, s.couldBreak, s.lockout, s.wayBack, s.check, s.existing, s.default, s.ours, s.limits]),
    links: t.links.map((l) => [l.before, l.after, l.cuts]),
  };
  return { reach: JSON.stringify(reach), texts: JSON.stringify(texts) };
}

// The files are our own build output, so their rows are trusted.
type Row = any;

function parse(file: string): Row {
  const data = JSON.parse(file) as Row;
  if (data.v !== VERSION) throw new Error("unknown version of the data files");
  return data;
}

export const decodeBundle = (reach: string, texts?: string): { model: Model; texts: Texts | null } => ({
  model: decodeReach(reach),
  texts: texts === undefined ? null : decodeTexts(texts),
});

export function decodeReach(reach: string): Model {
  const r = parse(reach);
  return {
    categories: r.categories.map(([id, name, group, compromised]: Row) => ({ id, name, group, compromised })),
    products: r.products.map(([id, code, name, otherNames, vendor, category, whoFor]: Row) => ({ id, code, name, otherNames, vendor, category, whoFor })),
    things: r.things.map(([product, way, whole, when, restores]: Row) => ({ product, way: WAYS[way as number]!, whole: whole === 1, when, restores })),
    settings: r.settings.map(([product, effect, plan, audience, lockout, limits, sameAs]: Row) => ({
      product,
      effect,
      plan,
      audience,
      lockout: lockout === 1,
      limits: limits.map(([thing, removed, ...together]: Row) => ({ thing, removed: removed === 1, with: together })),
      ...(sameAs === undefined ? {} : { sameAs }),
    })),
    links: r.links.map(([from, to, type, needs, gives, cuts]: Row) => ({
      from,
      to,
      type,
      needs,
      gives,
      cuts: cuts.map(([settings, limits]: Row) => ({ settings, limits: limits.map(([thing, removed]: Row) => ({ thing, removed: removed === 1 })) })),
    })),
  };
}

/** The site adds the settings' IDs to the file, for the links to their sources. */
export function decodeTexts(texts: string): Texts & { settingIds?: string[] } {
  const t = parse(texts);
  return {
    products: t.products.map((p: Row) => ({ compromised: p[0], namesNote: p[1], leavesOpen: p[2] })),
    things: t.things.map(([text, whenNote]: Row) => ({ text, whenNote })),
    settings: t.settings.map(([name, recommended, adviceFrom, adviceLabel, planNote, who, couldBreak, lockout, wayBack, check, existing, standard, ours, limits]: Row) => ({
      name, recommended, adviceFrom, adviceLabel, planNote, who, couldBreak, lockout, wayBack, check, existing, default: standard, ours, limits,
    })),
    links: t.links.map(([before, after, cuts]: Row) => ({ before, after, cuts })),
    ...(t.settingIds ? { settingIds: t.settingIds as string[] } : {}),
  };
}
