import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DataError, loadData, validateData, type RawData } from "../lib/load.ts";
import { COMMIT, evidence, exampleData, link, setting, thing } from "./helpers/example.ts";

// Test data is edited freely.
type Loose = any;

function fails(change: (d: Loose) => void, ...expected: RegExp[]) {
  const data = exampleData() as Loose;
  change(data);
  assert.throws(
    () => validateData(data as RawData),
    (error: unknown) => {
      assert.ok(error instanceof DataError, String(error));
      for (const pattern of expected) assert.match(error.message, pattern);
      return true;
    },
  );
}

const gh = (d: Loose) => d.products.github;
const rules = (d: Loose) => gh(d).settings["main-branch-rules"];
const gwLink = (d: Loose) => gh(d).links["from-google-workspace"];

test("the example is valid, and so is an empty set of products", () => {
  assert.equal(validateData(exampleData()).products.length, 3);
  assert.equal(validateData({ list: [], categories: [], products: {} }).products.length, 0);
});

test("unknown fields and empty fields", () => {
  fails((d) => (gh(d).product.extra = 1), /data\/products\/github\/product\.json/, /extra/);
  fails((d) => (rules(d).who = "  "), /github\/settings\/main-branch-rules\.json: who/);
  fails((d) => (gwLink(d).before = ""), /github\/links\/from-google-workspace\.json: before/);
  fails((d) => (gh(d).product.things[0].evidence = []), /evidence/);
  fails((d) => (d.list[0].code = "0"), /data\/list\.json/);
  fails((d) => (d.list[0].who_for = " "), /data\/list\.json.*who_for/);
  fails((d) => delete d.products.aws.product.things[0].when_note, /when_note is required/);
});

test("no vendor evidence", () => {
  const other = [evidence(["reach", "limit", "link", "recommendation"], { from: "us-government" })];
  fails((d) => (gh(d).product.things[0].evidence = other), /login-code.*no vendor evidence/);
  fails((d) => (rules(d).evidence = other), /main-branch-rules\.json.*no vendor evidence/);
  fails((d) => (gwLink(d).evidence = other), /from-google-workspace\.json.*no vendor evidence/);
});

test("IDs that don't exist", () => {
  fails((d) => (rules(d).limits[0].thing = "nothing"), /main-branch-rules\.json: thing "nothing" doesn't exist/);
  fails((d) => (rules(d).limits[0].with = ["nothing"]), /setting "nothing" doesn't exist/);
  fails((d) => (gh(d).product.things[0].restores = ["nothing"]), /thing "nothing" doesn't exist/);
  fails((d) => (gwLink(d).to = "nothing"), /product "nothing" isn't on the list/);
  fails((d) => (gwLink(d).needs = ["google-workspace/nothing"]), /thing "google-workspace\/nothing" doesn't exist/);
  fails((d) => (gwLink(d).gives = ["aws/app-role"]), /gives "aws\/app-role" isn't a thing of github/);
  fails((d) => (gwLink(d).needs = ["aws/app-role"]), /needs "aws\/app-role" isn't a thing of/);
  fails((d) => (gwLink(d).cuts[0].settings = ["github/nothing"]), /setting "github\/nothing" doesn't exist/);
  fails((d) => (gwLink(d).cuts[0].limits[0].thing = "github/staff-main-branch"), /isn't in gives/);
  fails((d) => (rules(d).evidence[0].limits = ["login-code"]), /evidence names "login-code"/);
  fails((d) => (d.list[0].category = "nothing"), /category "nothing" doesn't exist/);
});

test("the undo rule", () => {
  fails((d) => delete rules(d).undo, /main-branch-rules\.json: the undo rule/);
});

test("a lockout without a known way back is allowed", () => {
  const d = exampleData() as Loose;
  rules(d).lockout = "Owners can be locked out";
  rules(d).way_back = "The vendor doesn't say";
  assert.ok(validateData(d as RawData));
});

test("a field marked as ours must have text of ours", () => {
  fails((d) => (rules(d).ours = ["lockout"]), /"lockout" is marked as ours/);
  fails((d) => (rules(d).ours = ["way_back"]) && (rules(d).way_back = "The vendor doesn't say"), /"way_back" is marked as ours/);
  const d = exampleData() as Loose;
  rules(d).ours = ["way_back", "check"];
  assert.ok(validateData(d as RawData));
});

test("a source without a quote needs the heading it sits under", () => {
  fails((d) => (rules(d).evidence = [evidence(["limit", "recommendation"]), { ...evidence(["who"]), quote: undefined }]), /needs "where"/);
  const d = exampleData() as Loose;
  rules(d).evidence = [evidence(["limit", "recommendation"]), { ...evidence(["who"]), quote: undefined, where: "Who can change it" }];
  assert.ok(validateData(d as RawData));
});

test("a removal needs a quote for limit, from the vendor", () => {
  const gw = (d: Loose) => d.products["google-workspace"].settings["separate-admin-account"];
  fails((d) => (gw(d).evidence = [evidence(["reach", "recommendation"])]), /"login-admin" is removed without a quote for "limit"/);
  fails((d) => (gw(d).evidence = [evidence(["recommendation"]), evidence(["limit"], { from: "us-government" })]), /without a quote for "limit"/);
  // A link to the page alone is no quote.
  fails((d) => (gw(d).evidence = [evidence(["recommendation"]), { ...evidence(["limit"]), quote: undefined, where: "Accounts" }]), /without a quote for "limit"/);
  fails((d) => (gwLink(d).evidence = [evidence(["link"])]), /"github\/login-code" is removed without a quote for "limit"/);
});

test("recommendations: a quote or 'ours', and a checker's label", () => {
  fails((d) => (rules(d).evidence = [evidence(["limit"])]), /recommendation has no quote/);
  fails((d) => (rules(d).advice_from = "us-government"), /recommendation has no quote/);
  fails((d) => {
    rules(d).advice_from = "checker";
    rules(d).evidence.push(evidence(["recommendation"], { from: "checker" }));
  }, /checker's advice has no label/);
  const ours = exampleData() as Loose;
  rules(ours).advice_from = "ours";
  rules(ours).evidence = [evidence(["reach"])];
  validateData(ours);
});

test("only a reach setting has limits, and only reach or entry cuts a link", () => {
  fails((d) => (rules(d).effect = "time"), /only a "reach" setting can have limits/);
  fails((d) => (rules(d).limits = []), /a "reach" setting needs limits/);
  fails((d) => (gh(d).settings["require-2fa"].effect = "recovery"), /a "recovery" setting can't cut a link/);
});

test("covered and the data folder go together", () => {
  fails((d) => (d.list[3].status = "covered"), /"slack" is covered but has no folder/);
  fails((d) => (d.list[2].status = "not-yet"), /data\/products\/aws.*isn't marked covered/);
  fails((d) => (d.products.unknown = d.products.aws), /unknown.*isn't on the list/);
  fails((d) => (gh(d).product.id = "gitlab"), /id "gitlab" doesn't match the folder/);
});

test("three things and three settings, unless the source describes fewer", () => {
  fails((d) => delete gh(d).product.settings_note, /github.*at least three things and three settings/);
});

test("uncovered sides have no IDs, covered sides need them", () => {
  fails((d) => (gwLink(d).needs = []), /google-workspace has no id in needs/);
  fails((d) => (gwLink(d).gives = []), /gives is empty/);
  fails((d) => (gh(d).links.out = link("github", "slack", ["github/login-code"], ["slack/x"])), /slack\/x/);
  fails((d) => (gwLink(d).from = "github"), /"github" can't be both ends/);
});

test("a group needs a quote and a need for each member", () => {
  fails((d) => (gwLink(d).from = ["google-workspace", "aws"]), /aws has no id in needs/, /no quote "for" aws/);
});

test("a quote for a group member of another class counts as the folder's source", () => {
  const d = exampleData() as Loose;
  d.list.push({ ...d.list[3], id: "closed", code: "09", name: "Closed", class: "C" });
  gwLink(d).from = ["google-workspace", "closed"];
  gwLink(d).evidence = [evidence(["link", "limit"], { for: "google-workspace" }), evidence(["link"], { for: "closed" })];
  validateData(d);
});

test("class B: two sentences for an item", () => {
  fails((d) => {
    d.list[1].class = "B";
    gh(d).product.things[0].evidence = [evidence(["reach"], { quote: "One. Two." }), evidence(["reach"], { quote: "Three." })];
  }, /login-code.*more than two sentences/);
});

test("class B: a link-only source counts no sentences", () => {
  const d = exampleData() as Loose;
  d.list[1].class = "B";
  gh(d).product.things[0].evidence = [evidence(["reach"], { quote: "One. Two." }), evidence(["reach"], { quote: undefined, where: "Accounts" })];
  validateData(d);
});

test("class C and U: only open files, a government or a checker", () => {
  const open = () => {
    const d = exampleData() as Loose;
    d.list[2].class = "C";
    d.list[2].origin = "open-files";
    d.products.aws.product.open_files = { repository: "https://github.com/example/files", license: "MIT", leaves_open: "Roles" };
    const repo = { from: "vendor-files", url: "https://github.com/example/files", repo: { file: "a.md", commit: COMMIT } };
    const items = [d.products.aws.product.things[0], d.products.aws.settings["name-the-outside-system"], d.products.aws.links["from-github"]];
    for (const item of items) item.evidence = [evidence(["reach", "limit", "link", "recommendation"], repo)];
    return d;
  };
  validateData(open());
  const fail = (change: (d: Loose) => void, pattern: RegExp) => {
    const d = open();
    change(d);
    assert.throws(() => validateData(d), pattern);
  };
  fail((d) => (d.products.aws.product.things[0].evidence[0].from = "vendor"), /not one of its open files/);
  fail((d) => delete d.products.aws.product.things[0].evidence[0].repo, /not one of its open files/);
  fail((d) => (d.products.aws.product.things[0].evidence[0].url = "https://github.com/example/other"), /not one of its open files/);
});

test("a page from open files says so", () => {
  fails((d) => (d.list[2].origin = "open-files"), /built from open files but doesn't say so/);
  fails((d) => (d.products.aws.product.open_files = { repository: "https://github.com/a/b", license: "MIT", leaves_open: "x" }), /origin isn't "open-files"/);
});

test("repository evidence points to GitHub", () => {
  fails((d) => (rules(d).evidence[0].repo = { file: "a.md", commit: COMMIT }), /needs a GitHub url, or the name/);
});

test("codes, IDs and names are unique", () => {
  fails((d) => (d.list[1].code = "00"), /code "00" is used twice/);
  fails((d) => (d.list[1].name = "AWS"), /name "AWS" is used twice/);
  fails((d) => (d.list[1].id = "aws"), /id "aws" is used twice/);
  fails((d) => gh(d).product.things.push(thing("login-code", "key")), /thing "login-code" is used twice/);
  fails((d) => (gh(d).settings.other = setting("Protect the main branch", [{ thing: "login-code", to: "removed" }])), /setting name .* is used twice/);
});

test("loads a data folder, and names a file that isn't JSON", () => {
  const dir = mkdtempSync(join(tmpdir(), "blast-"));
  try {
    const raw = exampleData() as Loose;
    const write = (path: string, value: unknown) => writeFileSync(join(dir, path), JSON.stringify(value));
    write("categories.json", raw.categories);
    write("list.json", raw.list.map((p: Loose) => ({ ...p, status: "not-yet" })));
    assert.equal(loadData(dir).products.length, 0);
    write("list.json", raw.list);
    for (const [id, f] of Object.entries<Loose>(raw.products)) {
      for (const sub of ["settings", "links"]) mkdirSync(join(dir, "products", id, sub), { recursive: true });
      write(`products/${id}/product.json`, f.product);
      for (const sub of ["settings", "links"]) for (const [name, value] of Object.entries(f[sub])) write(`products/${id}/${sub}/${name}.json`, value);
    }
    assert.equal(loadData(dir).products.length, 3);
    writeFileSync(join(dir, "products/aws/notes.txt"), "x");
    assert.throws(() => loadData(dir), /products\/aws\/notes\.txt: unexpected file/);
    rmSync(join(dir, "products/aws/notes.txt"));
    writeFileSync(join(dir, "products/aws/product.json"), "{");
    assert.throws(() => loadData(dir), /products\/aws\/product\.json: not valid JSON/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("same_as: the target exists if its product is covered, without chains or itself", () => {
  const admin = (d: Loose) => d.products["google-workspace"].settings["separate-admin-account"];
  const valid = (target: string) => {
    const d = exampleData() as Loose;
    admin(d).same_as = target;
    const [product, name] = target.split("/") as [string, string];
    const other = d.products[product]?.settings[name];
    if (other) Object.assign(admin(d), { effect: other.effect, plan: other.plan, lockout: other.lockout });
    validateData(d);
  };
  valid("github/main-branch-rules");
  valid("slack/anything");
  const at = /google-workspace\/settings\/separate-admin-account\.json: same_as/;
  fails((d) => Object.assign(admin(d), { same_as: "github/main-branch-rules", lockout: "Locks you out.", way_back: "Switch it back." }), at, /must match/);
  fails((d) => (admin(d).same_as = "github/nothing"), at, /"github\/nothing" doesn't exist/);
  fails((d) => (admin(d).same_as = "nothing/x"), at, /product "nothing" isn't on the list/);
  fails((d) => (admin(d).same_as = "google-workspace/separate-admin-account"), at, /itself/);
  fails((d) => (admin(d).same_as = "main-branch-rules"), /same_as: must be "product\/name"/);
  fails((d) => {
    admin(d).same_as = "github/main-branch-rules";
    rules(d).same_as = "aws/name-the-outside-system";
  }, at, /has a same_as of its own/);
});
