/** Reads and checks all data. Every message names the file and the rule. Node only. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { z } from "zod";
import { isUnsaid } from "./words.ts";
import {
  categorySchema,
  linkSchema,
  listEntrySchema,
  productSchema,
  settingSchema,
  type Category,
  type Evidence,
  type Link,
  type ListEntry,
  type ProductInfo,
  type Setting,
} from "./schema.ts";

export interface RawData {
  list: unknown;
  categories: unknown;
  products: Record<string, { product: unknown; settings: Record<string, unknown>; links: Record<string, unknown> }>;
}

export interface LoadedProduct {
  id: string;
  info: ProductInfo;
  /** Sorted by ID, which is the file name. */
  settings: Setting[];
  links: Link[];
}

export interface Loaded {
  list: ListEntry[];
  categories: Category[];
  products: LoadedProduct[];
}

export class DataError extends Error {
  problems: string[];
  constructor(problems: string[]) {
    super(`${problems.length} problem(s) in the data:\n${problems.join("\n")}`);
    this.name = "DataError";
    this.problems = problems;
  }
}

export function loadData(dir: string | URL): Loaded {
  const root = dir instanceof URL ? fileURLToPath(dir) : dir;
  const problems: string[] = [];
  const read = (path: string): unknown => {
    try {
      return JSON.parse(readFileSync(join(root, path), "utf8"));
    } catch (error) {
      problems.push(`data/${path}: ${error instanceof SyntaxError ? "not valid JSON" : "can't be read"}`);
      return undefined;
    }
  };
  const entries = (path: string) => (existsSync(join(root, path)) ? readdirSync(join(root, path), { withFileTypes: true }) : []);

  const raw: RawData = { list: read("list.json"), categories: read("categories.json"), products: {} };
  for (const folder of entries("products")) {
    const base = `products/${folder.name}`;
    if (!folder.isDirectory()) {
      problems.push(`data/${base}: unexpected file`);
      continue;
    }
    const product: RawData["products"][string] = { product: undefined, settings: {}, links: {} };
    for (const entry of entries(base)) {
      if (entry.name === "product.json") product.product = read(`${base}/product.json`);
      else if (entry.isDirectory() && (entry.name === "settings" || entry.name === "links")) {
        for (const file of entries(`${base}/${entry.name}`)) {
          const path = `${base}/${entry.name}/${file.name}`;
          if (!file.isFile() || !file.name.endsWith(".json")) problems.push(`data/${path}: unexpected file`);
          else product[entry.name][file.name.slice(0, -5)] = read(path);
        }
      } else problems.push(`data/${base}/${entry.name}: unexpected file`);
    }
    raw.products[folder.name] = product;
  }
  if (problems.length) throw new DataError(problems);
  return validateData(raw);
}

export function validateData(raw: RawData): Loaded {
  const problems: string[] = [];
  const fail = (file: string, rule: string) => void problems.push(`${file}: ${rule}`);
  const parse = <T>(schema: z.ZodType<T>, value: unknown, file: string): T | undefined => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    for (const issue of result.error.issues) fail(file, issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message);
    return undefined;
  };
  const each = <T>(schema: z.ZodType<T>, value: unknown, file: string): T[] => {
    if (!Array.isArray(value)) return fail(file, "must be a list"), [];
    return value.flatMap((item, i) => parse(schema, item, `${file} [${(item as { id?: string })?.id ?? i}]`) ?? []);
  };

  const list = each(listEntrySchema, raw.list, "data/list.json");
  const categories = each(categorySchema, raw.categories, "data/categories.json");
  const products: LoadedProduct[] = [];
  for (const id of Object.keys(raw.products).sort()) {
    const folder = raw.products[id]!;
    const base = `data/products/${id}`;
    const info = parse(productSchema, folder.product, `${base}/product.json`);
    const files = <T extends object>(kind: "settings" | "links", schema: z.ZodType<T>) =>
      Object.keys(folder[kind])
        .sort()
        .flatMap((name) => {
          const item = parse(schema, folder[kind][name], `${base}/${kind}/${name}.json`);
          if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail(`${base}/${kind}/${name}.json`, "the file name must be an ID");
          return item ? [{ ...item, id: name }] : [];
        });
    const settings = files("settings", settingSchema);
    const links = files("links", linkSchema);
    if (info) products.push({ id, info, settings, links });
  }
  // The rules across files assume that each file on its own is well formed.
  if (problems.length) throw new DataError(problems);

  const unique = (values: string[], file: string, what: string) => {
    const seen = new Set<string>();
    for (const value of values) {
      if (seen.has(value)) fail(file, `${what} "${value}" is used twice`);
      seen.add(value);
    }
  };
  unique(list.map((p) => p.id), "data/list.json", "id");
  unique(list.map((p) => p.code), "data/list.json", "code");
  unique(list.map((p) => p.name), "data/list.json", "name");
  unique(categories.map((c) => c.id), "data/categories.json", "id");
  unique(categories.map((c) => c.name), "data/categories.json", "name");

  const byId = new Map(list.map((p) => [p.id, p]));
  const categoryIds = new Set(categories.map((c) => c.id));
  for (const p of list) {
    if (!categoryIds.has(p.category)) fail("data/list.json", `${p.id}: category "${p.category}" doesn't exist`);
    if (p.status === "covered" && !raw.products[p.id]) fail("data/list.json", `"${p.id}" is covered but has no folder in data/products`);
  }

  const things = new Set(products.flatMap((p) => p.info.things.map((t) => `${p.id}/${t.id}`)));
  const settings = new Map<string, Setting>(products.flatMap((p) => p.settings.map((s): [string, Setting] => [`${p.id}/${s.id}`, s])));

  for (const product of products) {
    const base = `data/products/${product.id}`;
    const entry = byId.get(product.id);
    const { info } = product;
    const file = `${base}/product.json`;
    if (!entry) {
      fail(base, `"${product.id}" isn't on the list`);
      continue;
    }
    if (entry.status !== "covered") fail(base, `has a folder but isn't marked covered in data/list.json`);
    if (info.id !== product.id) fail(file, `id "${info.id}" doesn't match the folder`);
    if ((info.things.length < 3 || product.settings.length < 3) && !info.settings_note) {
      fail(file, "covered needs at least three things and three settings, or a settings_note that says the source describes fewer");
    }
    if (entry.origin === "open-files" && !info.open_files) fail(file, "the page is built from open files but doesn't say so: open_files is missing");
    if (entry.origin !== "open-files" && info.open_files) fail(file, `open_files is set but the origin isn't "open-files"`);

    const local = new Set(info.things.map((t) => t.id));
    unique(info.things.map((t) => t.id), file, "thing");
    unique(info.things.map((t) => t.text), file, "thing text");
    unique(product.settings.map((s) => s.name), `${base}/settings`, "setting name");
    const localSettings = new Set(product.settings.map((s) => s.id));

    for (const t of info.things) {
      const where = `${file} [${t.id}]`;
      if (t.when !== "default" && !t.when_note) fail(where, `when_note is required when "when" is "${t.when}"`);
      for (const other of t.restores ?? []) {
        if (!local.has(other)) fail(where, `thing "${other}" doesn't exist`);
      }
      checkEvidence(where, product.id, t.evidence, []);
    }

    for (const s of product.settings) {
      const where = `${base}/settings/${s.id}.json`;
      if (s.effect === "reach" && !s.limits.length) fail(where, `a "reach" setting needs limits`);
      if (s.effect !== "reach" && s.limits.length) fail(where, `only a "reach" setting can have limits`);
      unique(s.limits.map((l) => l.thing), where, "limited thing");
      for (const limit of s.limits) {
        const thing = info.things.find((t) => t.id === limit.thing);
        if (!thing) fail(where, `thing "${limit.thing}" doesn't exist`);
        for (const other of limit.with ?? []) {
          if (other === s.id || !localSettings.has(other)) fail(where, `setting "${other}" doesn't exist, or is this one`);
        }
        if (thing && (thing.way === "login" || thing.way === "staff") && !s.undo) {
          fail(where, `the undo rule: it changes "${limit.thing}" (${thing.way}) but doesn't say why the person can't switch it back (undo)`);
        }
        if (limit.to === "removed") checkRemoval(where, limit.thing, s.evidence);
      }
      for (const field of s.ours ?? []) {
        if (!s[field] || isUnsaid(s[field])) fail(where, `"${field}" is marked as ours but has no text of ours`);
      }
      if (s.advice_from !== "ours") {
        const from = s.advice_from === "vendor" ? ["vendor", "vendor-files"] : [s.advice_from];
        if (!s.evidence.some((e) => e.supports.includes("recommendation") && from.includes(e.from))) {
          fail(where, `the recommendation has no quote from "${s.advice_from}" that supports it, and isn't marked "ours"`);
        }
      }
      if (s.advice_from === "checker" && !s.advice_label) fail(where, "a checker's advice has no label (advice_label)");
      checkEvidence(where, product.id, s.evidence, s.limits.map((l) => l.thing));
      if (s.same_as) checkSameAs(where, `${product.id}/${s.id}`, s.same_as);
    }

    if (info.evidence) checkEvidence(file, product.id, info.evidence, []);
    for (const link of product.links) checkLink(`${base}/links/${link.id}.json`, product.id, link);
  }

  function checkSameAs(where: string, self: string, target: string) {
    const owner = target.split("/")[0]!;
    if (target === self) fail(where, "same_as names the setting itself");
    else if (!byId.has(owner)) fail(where, `same_as: product "${owner}" isn't on the list`);
    // A product without a folder has no settings to check yet. The site ignores such a target.
    else if (products.some((p) => p.id === owner)) {
      const other = settings.get(target);
      if (!other) fail(where, `same_as: setting "${target}" doesn't exist`);
      else if (other.same_as) fail(where, `same_as: "${target}" has a same_as of its own. Name the last one`);
      // The shared line takes its marks from the target, so none may be lost.
      else {
        const own = settings.get(self)!;
        if (own.effect !== other.effect || own.plan.needs !== other.plan.needs || !own.lockout !== !other.lockout)
          fail(where, `same_as: effect, plan and lockout must match those of "${target}"`);
      }
    }
  }

  function checkRemoval(where: string, thing: string, evidence: Evidence[]) {
    const backed = evidence.some(
      (e) => e.supports.includes("limit") && !!e.quote && (e.from === "vendor" || e.from === "vendor-files") && (!e.limits || e.limits.includes(thing)),
    );
    if (!backed) fail(where, `"${thing}" is removed without a quote for "limit" from the vendor`);
  }

  function checkEvidence(where: string, folder: string, evidence: Evidence[], limited: string[]) {
    if (!evidence.some((e) => e.from === "vendor" || e.from === "vendor-files")) fail(where, "no vendor evidence");
    // The class rules follow the product in whose folder the quote stands. "for" only says which
    // member of a group it backs. Addresses of other class C or U vendors are refused by the
    // rules made from SOURCES.md, in the tests and the quote check.
    const owner = byId.get(folder)!;
    const openFiles = products.find((p) => p.id === folder)?.info.open_files?.repository;
    for (const e of evidence) {
      if (!e.quote && !e.where) fail(where, `a source without a quote needs "where": the heading it sits under (${e.url})`);
      for (const id of e.limits ?? []) {
        if (!limited.includes(id)) fail(where, `evidence names "${id}", which this item doesn't limit`);
      }
      if (e.for && !byId.has(e.for)) fail(where, `product "${e.for}" isn't on the list`);
      if (e.repo && !repositoryOfEvidence(e)) fail(where, "a repository file needs a GitHub url, or the name of its repository");
      if ((owner.class === "C" || owner.class === "U") && e.from !== "us-government" && e.from !== "checker") {
        const same = !openFiles || repositoryOf(openFiles) === repositoryOf(e.url);
        if (e.from !== "vendor-files" || !e.repo || !same) fail(where, `a source of the class ${owner.class} vendor of "${owner.id}" is not one of its open files`);
      }
    }
    if (owner.class === "B") {
      const sentences = quotedSentences(evidence);
      if (sentences > 2) fail(where, `a class B item quotes more than two sentences of the vendor (${sentences})`);
    }
  }

  function checkLink(where: string, folder: string, link: Link) {
    const from = [link.from].flat();
    for (const id of [...from, link.to]) if (!byId.has(id)) fail(where, `product "${id}" isn't on the list`);
    unique(from, where, "product in from");
    if (from.includes(link.to)) fail(where, `"${link.to}" can't be both ends of a link`);
    const covered = (id: string) => products.some((p) => p.id === id);
    const owner = (id: string) => id.split("/")[0]!;

    for (const id of [...link.needs, ...link.gives]) if (!things.has(id)) fail(where, `thing "${id}" doesn't exist`);
    for (const id of link.needs) if (!from.includes(owner(id))) fail(where, `needs "${id}" isn't a thing of ${from.join(" or ")}`);
    for (const id of link.gives) if (owner(id) !== link.to) fail(where, `gives "${id}" isn't a thing of ${link.to}`);
    for (const id of from) {
      if (covered(id) && !link.needs.some((n) => owner(n) === id)) fail(where, `${id} has no id in needs`);
      if (from.length > 1 && !link.evidence.some((e) => e.for === id)) fail(where, `no quote "for" ${id}`);
    }
    if (covered(link.to) && !link.gives.length) fail(where, `${link.to} is covered but gives is empty`);

    for (const cut of link.cuts) {
      for (const id of cut.settings) {
        const setting = settings.get(id);
        if (!setting) fail(where, `setting "${id}" doesn't exist`);
        else if (setting.effect === "time" || setting.effect === "recovery") fail(where, `a "${setting.effect}" setting can't cut a link`);
      }
      for (const limit of cut.limits) {
        if (!link.gives.includes(limit.thing)) fail(where, `cut thing "${limit.thing}" isn't in gives`);
        if (limit.to === "removed") checkRemoval(where, limit.thing, link.evidence);
      }
    }
    checkEvidence(where, folder, link.evidence, link.cuts.flatMap((c) => c.limits.map((l) => l.thing)));
  }

  if (problems.length) throw new DataError(problems);
  return { list, categories, products };
}

const repositoryOfEvidence = (e: Evidence) => e.repo?.repository?.toLowerCase() ?? repositoryOf(e.url);

/** "owner/repo" in lower case, or null if the address isn't a GitHub repository. */
function repositoryOf(url: string): string | null {
  const match = /^https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/([^/?#]+)\/([^/?#]+)/.exec(url);
  return match ? `${match[1]}/${match[2]!.replace(/\.git$/, "")}`.toLowerCase() : null;
}

/** The sentences of the vendor that an item quotes, each quote counted once. Links without a quote count none. */
export function quotedSentences(evidence: Evidence[]): number {
  const quotes = evidence.filter((e) => e.from === "vendor").map((e) => e.quote).filter((q): q is string => !!q);
  return [...new Set(quotes)].reduce((n, q) => n + countSentences(q), 0);
}

function countSentences(quote: string): number {
  const plain = quote.replace(/\b(?:e\.g|i\.e|etc|vs)\./gi, "");
  return plain.split(/(?<=[.!?])["”’)]*\s+(?=["“‘(]*[\p{Lu}\p{N}])/u).length;
}
