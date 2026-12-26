import assert from "node:assert/strict";
import { test } from "node:test";
import { brotliCompressSync, constants } from "node:zlib";
import { decodeBundle, makeBundle } from "../lib/bundle.ts";
import { analyze } from "../lib/engine.ts";
import { validateData } from "../lib/load.ts";
import { resultsMarkdown } from "../lib/markdown.ts";
import { buildModel } from "../lib/model.ts";
import { bannedWords, promises } from "../lib/words.ts";
import { exampleData } from "./helpers/example.ts";
import { syntheticData } from "./helpers/synthetic.ts";

const data = validateData(exampleData());

test("the two files give back what the engine takes", () => {
  const { model, texts } = buildModel(data);
  const files = makeBundle(data);
  const back = decodeBundle(files.reach, files.texts);
  assert.deepEqual(back.model, model);
  assert.deepEqual(back.texts, texts);
  assert.equal(decodeBundle(files.reach).texts, null);
});

test("no vendor quotes and no why in the files", () => {
  const files = makeBundle(data);
  for (const text of [files.reach, files.texts]) assert.ok(!/A made-up sentence|made up/.test(text));
});

test("the results as Markdown", () => {
  const { model, texts } = buildModel(data);
  const result = analyze(model, model.products.map((_, i) => i));
  const md = resultsMarkdown(model, texts, result);
  assert.match(md, /1 of your 4 products isn't covered/);
  assert.match(md, /## Google Workspace/);
  assert.match(md, /After every change, your login still reaches 1 of 4 lines/);
  assert.match(md, /## Changes that cut the most\n\n[^\n]+\n\n1\. Google Workspace: Use a separate administrator account/);
  assert.match(md, /- \[ \] Protect the main branch/);
  assert.match(md, /- Slack: not covered yet/);
  assert.match(md, /if you connected them/);
  assert.deepEqual(bannedWords(md), []);
  assert.deepEqual(promises(md), []);
});

test("the banned words", () => {
  assert.deepEqual(bannedWords("This is Safe, secure and complete."), ["safe", "secure", "complete"]);
  assert.deepEqual(bannedWords("An incomplete security list, unsafe"), []);
  assert.deepEqual(promises("We guarantee it. You are always 100% covered, and this ensures it."), ["guarantee", "always", "100%", "ensures"]);
  assert.deepEqual(promises("Without any guarantee. That isn't a guarantee."), []);
});

test("all 649 products stay within the size limits", () => {
  const files = makeBundle(syntheticData());
  const size = (text: string) => brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  const reach = size(files.reach);
  const texts = size(files.texts);
  console.log(`reach.json ${reach} bytes, texts.json ${texts} bytes after brotli`);
  assert.ok(reach <= 100_000, `reach.json is ${reach}`);
  assert.ok(texts <= 800_000, `texts.json is ${texts}`);
});

test("all 649 products are worked out in time", () => {
  const { model } = buildModel(syntheticData());
  assert.equal(model.products.length, 649);
  const all = model.products.map((_, i) => i);
  analyze(model, all.slice(0, 20));
  let took = Infinity;
  let result = analyze(model, all);
  let first = result.lists[0]!;
  // The best of three, so that another program on the machine doesn't fail the test.
  for (let i = 0; i < 3; i++) {
    const start = performance.now();
    result = analyze(model, all);
    first = result.lists.reduce((a, b) => (b.before > a.before ? b : a));
    result.details(first.product, first.way);
    took = Math.min(took, performance.now() - start);
  }
  console.log(`${result.lists.length} lists, ${result.ranking.length} changes, ${first.before} lines in the longest, ${took.toFixed(0)} ms`);
  // 2 seconds on a processor slowed down four times.
  assert.ok(took < 500, `${took} ms`);
});
