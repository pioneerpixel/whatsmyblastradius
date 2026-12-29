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
import * as words from "../lib/words.ts";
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

test("Google Workspace says that it is for company accounts", () => {
  assert.equal(data.list.find((p) => p.id === "google-workspace")!.who_for, "Company accounts");
});

test("the files have the covered products and no other", () => {
  const files = makeBundle(data);
  const covered = data.list.filter((p) => p.status === "covered");
  const uncovered = data.list.filter((p) => p.status !== "covered");
  const rows = (JSON.parse(files.reach) as { products: [string, string, string][] }).products;
  assert.deepEqual(rows.map((p) => p[0]), covered.map((p) => p.id));
  const entries = new Set(rows.flatMap((p) => [p[0], p[2]]));
  for (const p of uncovered) assert.ok(!entries.has(p.id) && !entries.has(p.name), p.id);
  // The second file has no names: one row for each product of the first, in the same order.
  const texts = (JSON.parse(files.texts) as { products: unknown[] }).products;
  assert.equal(texts.length, covered.length);
  assert.ok(texts.every(Boolean));
});

test("our own words make no promises", () => {
  const { promises, bannedWords, ALWAYS_SAID, REACH_INTRO, STAFF_NOTE, NO_GUARANTEE, CUT_OFF, SOME_SETUPS, STATE_WORD } = words;
  for (const text of [ALWAYS_SAID, REACH_INTRO, STAFF_NOTE, NO_GUARANTEE, CUT_OFF, SOME_SETUPS, ...Object.values(STATE_WORD)]) {
    assert.deepEqual([...promises(text), ...bannedWords(text)], [], text);
  }
  const own = (value: unknown): string[] =>
    typeof value === "string" ? [value]
    : Array.isArray(value) ? value.flatMap((v) => own(v))
    : value && typeof value === "object" ? Object.entries(value).flatMap(([k, v]) => (k === "evidence" ? [] : own(v)))
    : [];
  for (const product of data.products) for (const text of own(product)) assert.deepEqual(words.promises(text), [], `${product.id}: ${text}`);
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
  assert.ok(resultsMarkdown(model, texts!, result, "https://example.com").length > 0);
  assert.equal(model.products.length, data.products.length);
});
