/** The real data, and the files made from it. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { decodeBundle, makeBundle } from "../lib/bundle.ts";
import { analyze } from "../lib/engine.ts";
import { loadData } from "../lib/load.ts";
import { licenseOf } from "../lib/licenses.ts";
import { resultsMarkdown } from "../lib/markdown.ts";
import { promises } from "../lib/words.ts";
import { refusalRules } from "../scripts/lib/refuse.ts";
import { writeTables } from "../scripts/lib/tables.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path: string) => readFileSync(`${root}/${path}`, "utf8");
const data = loadData(`${root}/data`);

test("the list has all products and categories", () => {
  assert.ok(data.list.length >= 649);
  assert.equal(data.categories.length, 38);
});

test("a code is never changed or reused", () => {
  const frozen = JSON.parse(read("test/fixtures/codes.json")) as Record<string, string>;
  const now = Object.fromEntries(data.list.map((p) => [p.id, p.code]));
  assert.deepEqual(now, frozen, "add a new product to test/fixtures/codes.json; never change a line in it");
});

test("the tables of PRODUCTS.md match the list", () => {
  const text = read("PRODUCTS.md").replace(/\r\n/g, "\n");
  assert.ok(writeTables(text, data.list, data.categories) === text, "run npm run tables");
});

test("no evidence address belongs to a class C or U product", () => {
  const refused = refusalRules(read("SOURCES.md"));
  for (const product of data.products) {
    const items = [...product.info.things, ...product.settings, ...product.links];
    for (const e of items.flatMap((i) => i.evidence)) assert.equal(refused(e.url), null, `${product.id}: ${e.url}`);
  }
});

test("our own words make no promises", () => {
  const own = (value: unknown, key = ""): string[] =>
    typeof value === "string" ? [value]
    : Array.isArray(value) ? value.flatMap((v) => own(v))
    : value && typeof value === "object" ? Object.entries(value).flatMap(([k, v]) => (k === "evidence" ? [] : own(v, k)))
    : [];
  for (const product of data.products) for (const text of own(product)) assert.deepEqual(promises(text), [], `${product.id}: ${text}`);
});

test("every source has its license, or is quoted briefly as class B", () => {
  const classOf = new Map(data.list.map((p) => [p.id, p.class]));
  for (const product of data.products) {
    const items = [...product.info.things, ...product.settings, ...product.links];
    for (const e of items.flatMap((i) => i.evidence)) {
      const license = licenseOf(e.url);
      assert.notEqual(license, undefined, `add the license of ${e.url} to lib/licenses.ts`);
      if (license === null) assert.equal(classOf.get(product.id), "B", `${product.id} quotes ${e.url}, which has no open license`);
    }
  }
});

test("the real data goes through both files and gives results", () => {
  const files = makeBundle(data);
  const { model, texts } = decodeBundle(files.reach, files.texts);
  const result = analyze(model, model.products.map((_, i) => i));
  assert.equal(result.covered.length, data.products.length);
  assert.ok(resultsMarkdown(model, texts!, result).length > 0);
});
