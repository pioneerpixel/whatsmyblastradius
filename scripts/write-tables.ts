/** npm run tables. With --check it only fails if the tables differ from the list. */
import { readFileSync, writeFileSync } from "node:fs";
import { loadData } from "../lib/load.ts";
import { writeTables } from "./lib/tables.ts";

const file = new URL("../PRODUCTS.md", import.meta.url);
const data = loadData(new URL("../data", import.meta.url));
const old = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const next = writeTables(old, data.list, data.categories);
if (old === next) console.log("PRODUCTS.md matches data/list.json");
else if (process.argv.includes("--check")) {
  console.error("PRODUCTS.md differs from data/list.json. Run: npm run tables");
  process.exitCode = 1;
} else {
  writeFileSync(file, next);
  console.log("PRODUCTS.md tables rewritten");
}
