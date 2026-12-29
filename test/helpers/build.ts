import { analyze, type Analysis } from "../../lib/engine.ts";
import { validateData, type RawData } from "../../lib/load.ts";
import { buildModel, WAYS, type Way } from "../../lib/model.ts";

/** Loads made-up data and gives the engine's results by text ID. */
export function build(raw: RawData) {
  const data = validateData(raw);
  const { model, texts, ids } = buildModel(data);
  const product = (id: string) => model.products.findIndex((p) => p.id === id);
  const run = (chosen: string[] = model.products.map((p) => p.id)) => {
    const result: Analysis = analyze(model, chosen.map(product));
    const name = (i: number) => model.products[i]!.id;
    return {
      result,
      counts: () => Object.fromEntries(result.lists.map((l) => [`${name(l.product)} ${l.way}`, [l.before, l.after, l.smaller]])),
      lines: (id: string, way: Way) =>
        Object.fromEntries(
          result.details(product(id), way).lines.map((l) => [
            ids.things[l.thing]!,
            { after: l.after, paidOnly: l.paidOnly, path: l.path.map((s) => ids.links[s.link]), afterPath: l.afterPath?.map((s) => ids.links[s.link]) ?? null, smaller: l.smaller },
          ]),
        ),
      ranking: () => result.ranking.map((c) => [c.settings.map((s) => ids.settings[s]).join(" + "), c.whole, c.removed, c.smaller]),
    };
  };
  return { data, model, texts, ids, product, run, ways: WAYS };
}
