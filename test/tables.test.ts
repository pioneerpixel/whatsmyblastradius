import assert from "node:assert/strict";
import { test } from "node:test";
import { validateData } from "../lib/load.ts";
import { writeTables } from "../scripts/lib/tables.ts";
import { categories, listEntry } from "./helpers/example.ts";

const list = validateData({
  list: [
    listEntry("a", "00", { name: "A", status: "not-yet", origin: "open-files", batch: 3 }),
    listEntry("b", "01", { name: "B", status: "cannot", reason: "forbidden", batch: undefined, origin: undefined }),
    listEntry("c", "02", { name: "C", status: "cannot", reason: "unclear", batch: undefined, origin: undefined }),
  ],
  categories,
  products: {},
}).list;

const page = (rows: string) => `# Products\n\nText | with a pipe.\n\n#### Tools (3)\n\n| Product | Why it counts | When |\n| --- | --- | --- |\n${rows}\n\n| Other | table |\n| --- | --- |\n`;

test("rewrites only the product tables", () => {
  const out = writeTables(page("| old | old | old |"), list, categories);
  assert.equal(out, page("| A | made up | Batch 3, open files |\n| B | made up | Can't: terms forbid it |\n| C | made up | Can't: terms unclear |"));
  assert.equal(writeTables(out, list, categories), out);
});

test("fails if a category has no table", () => {
  assert.throws(() => writeTables("# Products\n", list, categories), /Tools/);
});
