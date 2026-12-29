/** Every claim the site shows links to the vendor's documentation, or says that the vendor doesn't say. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadData, validateData } from "../lib/load.ts";
import { missingSources } from "../lib/sources.ts";
import { evidence, exampleData } from "./helpers/example.ts";

const data = loadData(fileURLToPath(new URL("../data", import.meta.url)));

test("every shown field has a source of its kind", () => {
  const missing = missingSources(data);
  assert.deepEqual(missing, [], `${missing.length} fields without a source:\n${missing.join("\n")}`);
});

// The example data has one evidence entry of the kinds its fields need; these tests change it.
type Loose = any;
const sourced = (change: (d: Loose) => void) => {
  const d = exampleData() as Loose;
  const gh = d.products.github;
  const all = ["reach", "limit", "default", "recommendation", "plan", "lockout", "link", "who", "existing", "could_break", "way_back", "check", "undo"];
  for (const t of gh.product.things) t.evidence = [evidence(["reach"])];
  for (const s of Object.values(gh.settings) as Loose[]) s.evidence = [evidence(all)];
  for (const l of Object.values(gh.links) as Loose[]) l.evidence = [evidence(all, { for: undefined })];
  change(d);
  return missingSources(validateData(d)).filter((m) => m.includes("/github/"));
};

test("a field is covered by an entry of its kind, and only of its kind", () => {
  assert.deepEqual(sourced(() => {}), []);
  const lines = sourced((d) => (d.products.github.settings["main-branch-rules"].evidence = [evidence(["limit", "recommendation"])]));
  assert.ok(lines.includes("data/products/github/settings/main-branch-rules.json: default"), lines.join("\n"));
  assert.ok(lines.includes("data/products/github/settings/main-branch-rules.json: plan"));
  assert.ok(!lines.some((l) => l.endsWith(": recommended")));
});

test('"The vendor doesn\'t say" and a plan of none need no source', () => {
  const lines = sourced((d) => {
    const s = d.products.github.settings["main-branch-rules"];
    s.evidence = [evidence(["limit", "recommendation", "undo"])];
    s.default = s.who = s.existing = s.could_break = s.way_back = s.check = "The vendor doesn't say";
    s.plan = { needs: "paid", note: "The vendor doesn't say" };
  });
  assert.deepEqual(lines, []);
});

test("a smaller state needs a limit entry for its own thing", () => {
  const lines = sourced((d) => {
    const s = d.products.github.settings["main-branch-rules"];
    s.limits.push({ thing: "login-code", to: { smaller: "Some stay" } });
    s.evidence = [evidence(["limit", "recommendation", "default", "plan", "who", "existing", "could_break", "way_back", "check"], { limits: ["login-code"] })];
  });
  assert.ok(lines.some((l) => l.endsWith("main-branch-rules.json: limits[staff-main-branch]")), lines.join("\n"));
  assert.ok(!lines.some((l) => l.includes("limits[login-code]")));
});

const KINDS = ["limit", "recommendation", "default", "plan", "who", "existing", "could_break", "way_back", "check", "undo"];
const rules = (d: Loose) => d.products.github.settings["main-branch-rules"];
const FILE = "data/products/github/settings/main-branch-rules.json";

test('only the exact words "The vendor doesn\'t say", with an optional full stop, stand for a source', () => {
  const lines = sourced((d) => {
    rules(d).evidence = [evidence(KINDS)];
    rules(d).default = "The vendor doesn't say. An administrator can change it.";
    rules(d).who = "The vendor doesn't say.";
    rules(d).check = "The vendor doesn't say";
    rules(d).evidence = [evidence(KINDS.filter((k) => k !== "default" && k !== "who"))];
  });
  assert.deepEqual(lines, [`${FILE}: default`]);
});

test('"The vendor doesn\'t say" is no source for a thing, a recommendation, a smaller state or a link', () => {
  const lines = sourced((d) => {
    d.products.github.product.things[1].text = "The vendor doesn't say";
    d.products.github.product.things[1].evidence = [evidence(["plan"])];
    rules(d).advice_from = "ours";
    rules(d).recommended = "The vendor doesn't say";
    rules(d).limits[0].to = { smaller: "The vendor doesn't say" };
    rules(d).evidence = [evidence(KINDS.filter((k) => k !== "limit" && k !== "recommendation"))];
    d.products.github.links["from-google-workspace"].before = "The vendor doesn't say";
    d.products.github.links["from-google-workspace"].evidence = [evidence(["limit"])];
  });
  for (const field of ["staff-main-branch: text", "main-branch-rules.json: recommended", "limits[staff-main-branch]", "from-google-workspace.json: before"]) {
    assert.ok(lines.some((l) => l.endsWith(field)), `${field}\n${lines.join("\n")}`);
  }
});

test("a descriptive field needs an entry from the vendor", () => {
  const lines = sourced((d) => (rules(d).evidence = [evidence(["recommendation"]), evidence(KINDS, { from: "checker" })]));
  for (const field of ["default", "plan", "who", "way_back", "check", "undo"]) assert.ok(lines.includes(`${FILE}: ${field}`), field);
  // The recommendation follows whose advice it is.
  const own = sourced((d) => {
    rules(d).advice_from = "ours";
    rules(d).evidence = [evidence(["plan"]), evidence(KINDS.filter((k) => k !== "recommendation"), { from: "checker" })];
  });
  assert.ok(!own.includes(`${FILE}: recommended`), own.join("\n"));
});

test("each shown undo text needs an entry with the undo tag", () => {
  const lines = sourced((d) => (rules(d).evidence = [evidence(KINDS.filter((k) => k !== "undo"))]));
  assert.deepEqual(lines, [`${FILE}: undo`]);
});

test("reach, limit, default and a recommendation need the vendor's words; the rest may be a link", () => {
  const linked = (kinds: string[]) => ({ ...evidence(kinds), quote: undefined, where: "Settings" });
  assert.deepEqual(sourced((d) => (rules(d).evidence = [evidence(["limit", "recommendation", "default"]), linked(KINDS.filter((k) => !["limit", "recommendation", "default"].includes(k)))])), []);
  const lines = sourced((d) => {
    rules(d).evidence = [linked(KINDS)];
    d.products.github.product.things[1].evidence = [linked(["reach"])];
  });
  for (const field of ["recommended", "default", "limits[staff-main-branch]", "staff-main-branch: text"]) assert.ok(lines.some((l) => l.endsWith(field)), field);
  for (const field of ["plan", "who", "way_back", "check", "undo"]) assert.ok(!lines.some((l) => l.endsWith(`: ${field}`)), field);
});

test("a class B item that used its two quoted sentences may link instead of quoting", () => {
  const linked = { ...evidence(KINDS), quote: undefined, where: "Settings" };
  const change = (quote: string) => (d: Loose) => {
    d.list.find((p: Loose) => p.id === "github").class = "B";
    rules(d).evidence = [evidence(["limit", "recommendation"], { quote }), linked];
  };
  assert.deepEqual(sourced(change("One sentence here. Another one here.")), []);
  assert.ok(sourced(change("Only one sentence here.")).includes(`${FILE}: default`));
});

test("the product notes need a source; what compromised means does not", () => {
  const notes = (d: Loose) => Object.assign(d.products.github.product, { names_note: "Also called Hub.", open_files: { repository: "https://github.com/a/b", license: "MIT", leaves_open: "Roles" } });
  const lines = sourced((d) => {
    notes(d);
    d.products.github.product.compromised = "Whoever holds the login.";
    d.list.find((p: Loose) => p.id === "github").origin = "open-files";
  });
  assert.ok(lines.includes("data/products/github/product.json: names_note"));
  assert.ok(lines.includes("data/products/github/product.json: open_files.leaves_open"));
  assert.ok(!lines.some((l) => l.includes("compromised")));
  const covered = sourced((d) => {
    notes(d);
    d.products.github.product.evidence = [evidence(["reach"])];
    d.list.find((p: Loose) => p.id === "github").origin = "open-files";
  });
  assert.deepEqual(covered, []);
});

test("a limit's with list is covered by that limit's entry, and only by it", () => {
  const withOther = (kinds: string[]) => (d: Loose) => {
    rules(d).limits[0].with = ["require-2fa"];
    rules(d).evidence = [evidence(kinds)];
  };
  const base = KINDS.filter((k) => k !== "limit");
  assert.deepEqual(sourced(withOther(KINDS)), []);
  assert.deepEqual(sourced(withOther(base)), [`${FILE}: limits[staff-main-branch]`]);
});

test("a plan of none is no claim only when the note says that no page names a plan", () => {
  const plan = (note: string) => sourced((d) => {
    rules(d).plan = { needs: "none", note };
    rules(d).evidence = [evidence(KINDS.filter((k) => k !== "plan"))];
  });
  for (const note of ["Anthropic's page names no paid plan", "The vendor names no paid plan", "PyPI's pages name no paid plan for this."]) assert.deepEqual(plan(note), [], note);
  assert.deepEqual(plan("Every plan"), [`${FILE}: plan`]);
});
