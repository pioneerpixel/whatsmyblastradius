import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { decodeShare, encodeShare } from "../lib/share.ts";

const list = JSON.parse(readFileSync(new URL("../data/list.json", import.meta.url), "utf8")) as { code: string }[];
const known = new Set(list.map((p) => p.code));

test("encodes codes once each, in ascending order", () => {
  assert.equal(encodeShare(["a0", "0Z", "00", "0Z", "A1"]), "1.000ZA1a0");
  assert.equal(encodeShare([]), "1.");
});

test("all products fit and come back", () => {
  const hash = encodeShare(known);
  assert.equal(hash.length, 2 + 2 * list.length);
  assert.deepEqual(decodeShare(`#${hash}`, known), { codes: [...known].sort(), unknown: [], oddLength: false, unknownVersion: null });
});

test("reports unknown codes, odd length and unknown versions, and opens the rest", () => {
  assert.deepEqual(decodeShare("#1.00zz0000", known), { codes: ["00"], unknown: ["zz"], oddLength: false, unknownVersion: null });
  assert.deepEqual(decodeShare("#1.000", known), { codes: ["00"], unknown: [], oddLength: true, unknownVersion: null });
  assert.deepEqual(decodeShare("#2.00", known), { codes: ["00"], unknown: [], oddLength: false, unknownVersion: "2" });
  assert.equal(decodeShare("#top", known).unknownVersion, "top");
  assert.deepEqual(decodeShare("", known), { codes: [], unknown: [], oddLength: false, unknownVersion: null });
});
