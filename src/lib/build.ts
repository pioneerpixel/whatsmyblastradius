/** Read once at build time. Node only. */
import { shortName } from "../../lib/words.ts";
import { createHash } from "node:crypto";
import { makeBundle } from "../../lib/bundle.ts";
import { loadData } from "../../lib/load.ts";
import { buildModel, coveredOnly } from "../../lib/model.ts";

export const data = loadData("data");
/** The list entries of the covered products: the only ones the site names. */
export const products = coveredOnly(data).list;
export const built = buildModel(data);
const bundle = makeBundle(data);

/** The setting IDs go into the second file too: the results link to each setting's anchor. */
const texts = JSON.stringify({ ...JSON.parse(bundle.texts), settingIds: built.ids.settings });
export const dataFiles = { reach: bundle.reach, texts };

const name = (kind: "reach" | "texts") => `${kind}.${createHash("sha256").update(dataFiles[kind]).digest("hex").slice(0, 12)}`;
export const dataNames = { reach: name("reach"), texts: name("texts") };

const newest = (dates: string[]) => dates.sort().at(-1)!;
const datesOf = (p: (typeof data.products)[number]) => [...p.info.things, ...p.settings, ...p.links].flatMap((x) => x.evidence.map((e) => e.read));
export const readDate = (id: string) => newest(datesOf(data.products.find((p) => p.id === id)!));
export const newestRead = newest(data.products.flatMap(datesOf));

export const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const entry = (id: string) => data.list.find((p) => p.id === id)!;
export const nameOf = (id: string) => shortName(entry(id).name);
export const indexOf = (id: string) => built.model.products.findIndex((p) => p.id === id);
