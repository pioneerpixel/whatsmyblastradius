/** "Do these first" (SPEC.md section 4), the links of a group of lines, and the words for both. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze } from "../lib/engine.ts";
import { firstSteps, inSomeSetups, linkGroups, otherWay, settingMarks, settingOrder, signInNames } from "../lib/first.ts";
import { loadData, type RawData } from "../lib/load.ts";
import { resultsMarkdown } from "../lib/markdown.ts";
import { buildModel } from "../lib/model.ts";
import { ifLinks, linkPhrase, signInTitle, shortName } from "../lib/words.ts";
import { build } from "./helpers/build.ts";
import { evidence, exampleData, folder, link, listEntry, categories, setting, thing } from "./helpers/example.ts";

type Built = ReturnType<typeof build>;

/** The lines of "Do these first" with text IDs: the settings of each line. */
function named(b: Pick<Built, "model" | "ids">, chosen: string[]) {
  const result = analyze(b.model, chosen.map((id) => b.model.products.findIndex((p) => p.id === id)));
  return firstSteps(b.model, result).map((s) => [s.kind, ...(s.kind === "sign-in" ? s.settings : s.change.settings).map((i) => b.ids.settings[i]!)]);
}

const removed = (t: string) => ({ thing: t, to: "removed" });
const smaller = (t: string) => ({ thing: t, to: { smaller: `Some of ${t} stays` } });
const entry = (name: string, extra: Record<string, unknown> = {}) => setting(name, [], { effect: "entry", undo: undefined, ...extra });

function make(products: RawData["products"]): RawData {
  return { list: Object.keys(products).map((id, i) => listEntry(id, `0${i}`)), categories, products };
}

const all = (raw: RawData) => {
  const b = build(raw);
  return named(b, b.model.products.map((p) => p.id));
};

test("first steps of the worked example", () => {
  // The only free setting that makes getting in harder is the line itself. A change to a thing
  // that everybody has (the main branch, here) comes before one that only some have.
  assert.deepEqual(all(exampleData()), [
    ["sign-in", "github/require-2fa"],
    ["change", "google-workspace/separate-admin-account"],
    ["change", "github/main-branch-rules"],
    ["change", "aws/name-the-outside-system"],
  ]);
});

test("ways back come first, a paid plan is left out, and there are five lines at most", () => {
  const things = [..."abcdefg"].map((t) => thing(t, "login"));
  const settings = Object.fromEntries([..."abcdefg"].map((t) => [`s-${t}`, setting(`S ${t}`, [removed(t)])]));
  const raw = make({
    p: folder("p", things, {
      ...settings,
      "a-entry": entry("Entry"),
      "b-paid": entry("Paid", { plan: { needs: "paid", note: "Paid" } }),
      "c-back": entry("Back", { effect: "recovery" }),
    }),
  });
  assert.deepEqual(all(raw), [
    ["sign-in", "p/c-back", "p/a-entry"],
    ["change", "p/s-a"],
    ["change", "p/s-b"],
    ["change", "p/s-c"],
    ["change", "p/s-d"],
  ]);
});

test("without a free entry setting there is no sign-in line", () => {
  const raw = make({
    p: folder("p", [thing("a", "login")], {
      back: entry("Back", { effect: "recovery" }),
      paid: entry("Paid", { plan: { needs: "paid", note: "Paid" } }),
      s: setting("S", [removed("a")]),
    }),
  });
  assert.deepEqual(all(raw), [["change", "p/s"]]);
  assert.deepEqual(all(make({ p: folder("p", [thing("a", "login")]) })), []);
});

test("a change is skipped if it shares a setting with a line above, or changes nothing new", () => {
  const raw = make({
    p: folder("p", [thing("a", "login", { whole: true }), thing("b", "login"), thing("c", "login")], {
      both: setting("Both", [removed("a"), removed("b")]),
      one: setting("One", [smaller("a")]),
      // Shares a setting with the first line, through the joint entry below.
      joint: setting("Joint", [{ ...removed("c"), with: ["both"] }]),
      more: setting("More", [smaller("b"), smaller("c")]),
    }),
  });
  assert.deepEqual(all(raw), [
    ["change", "p/both"],
    ["change", "p/more"],
  ]);
});

test("a limit that waits for another setting doesn't count for a change without it", () => {
  const raw = make({
    p: folder("p", [thing("d", "login"), thing("m", "login", { whole: true, when: "if-made", when_note: "If made" })], {
      // Alone, it changes only m, which only some have. So y comes first, though it counts less.
      a: setting("A", [{ ...removed("d"), with: ["z"] }, smaller("m")]),
      y: setting("Y", [smaller("d")]),
      z: entry("Z"),
    }),
  });
  assert.deepEqual(all(raw), [
    ["sign-in", "p/z"],
    ["change", "p/y"],
    ["change", "p/a"],
  ]);
});

test("a change that only counts through a link isn't skipped for changing nothing new", () => {
  const raw = make({
    a: folder("a", [thing("t", "login"), thing("u", "login")], { s: setting("s", [{ ...removed("u"), with: ["q"] }]), q: entry("q") }),
    b: folder("b", [thing("t", "app")], {}, { in: link("a", "b", ["a/t"], ["b/t"], [{ settings: ["a/s"], limits: [smaller("b/t")] }]) }),
  });
  assert.deepEqual(all(raw), [
    ["sign-in", "a/q"],
    ["change", "a/s"],
  ]);
});

const data = loadData(new URL("../data/", import.meta.url));
const real = buildModel(data);
const ALL = ["google-workspace", "entra", "aws", "digitalocean", "google-cloud", "azure", "github", "cursor"];
const at = (id: string) => real.model.products.findIndex((p) => p.id === id);

/*
 * The expected lines were worked out by hand from the data files and the rule. Only the
 * setting "separate administrator account" changes a thing that every Workspace has.
 */
test("Google Workspace alone", () => {
  assert.deepEqual(named(real, ["google-workspace"]), [
    ["sign-in", "google-workspace/second-super-admin", "google-workspace/require-2-step"],
    ["change", "google-workspace/separate-admin-account"],
    // Then what only some setups have: a whole account first, then by ID.
    ["change", "google-workspace/narrow-domain-wide"],
    ["change", "google-workspace/limit-outside-sharing"],
    ["change", "google-workspace/review-apps"],
  ]);
});

test("Google Workspace and GitHub", () => {
  assert.deepEqual(named(real, ["google-workspace", "github"]), [
    // GitHub stands first: both have five lines in their longest list, so the name decides.
    ["sign-in", "google-workspace/second-super-admin", "github/require-2fa", "google-workspace/require-2-step"],
    ["change", "google-workspace/separate-admin-account"],
    // The order of the ranking in test 3 of hand-worked.test.ts.
    ["change", "github/restrict-classic-tokens"],
    ["change", "google-workspace/narrow-domain-wide"],
    ["change", "github/selected-repositories"],
  ]);
  const result = analyze(real.model, ["google-workspace", "github"].map(at));
  const line = firstSteps(real.model, result)[0]!;
  assert.ok(line.kind === "sign-in");
  assert.deepEqual(signInNames(real.model, result, line.settings), ["GitHub", "Google Workspace"]);
});

test("all of batch 1", () => {
  const lines = named(real, ALL);
  assert.equal(lines.length, 5);
  const [signIn, second, third] = lines;
  // The ways back first, then every free setting that makes getting in harder. Workspace has
  // the longest list and Entra ID the next one.
  assert.deepEqual(signIn!.slice(0, 5), ["sign-in", "google-workspace/second-super-admin", "entra/emergency-accounts", "google-workspace/require-2-step", "entra/security-defaults"]);
  assert.deepEqual(signIn!.slice(5).sort(), ["aws/root-mfa", "digitalocean/require-secure-sign-in", "github/require-2fa", "google-cloud/require-2-step"]);
  assert.deepEqual(second, ["change", "entra/separate-admin-account"]);
  assert.deepEqual(third, ["change", "azure/narrow-everyday-role"]);
  // Each only changes what a line above already changes.
  assert.ok(!lines.flat().some((id) => id.endsWith("/just-in-time")), lines.join(" | "));
});

/** The links behind the group of lines that one link brings, by ID. */
function direct(chosen: string[], of: string, way: "login" | "staff", last: string) {
  const result = analyze(real.model, chosen.map(at));
  const lines = result.details(at(of), way).lines;
  return linkGroups(real.model, lines).find((g) => g.links[0]!.link === real.ids.links.indexOf(last))?.links.map((l) => real.ids.links[l.link]) ?? [];
}

test("every direct link to the same things is named, the one of the path first", () => {
  const stack = ["google-workspace", "github"];
  assert.deepEqual(direct(stack, "google-workspace", "login", "github/from-google-workspace"), ["github/from-google-workspace", "github/from-google-workspace-mailbox"]);
  // No path ends in the mailbox link, so it has no group of its own.
  assert.deepEqual(direct(stack, "google-workspace", "login", "github/from-google-workspace-mailbox"), []);
  assert.deepEqual(direct(stack, "google-workspace", "staff", "github/from-google-workspace-coworker"), ["github/from-google-workspace-coworker"]);
});

test("a direct link must be open from the same product and give a thing of the group", () => {
  const b = build(
    make({
      a: folder("a", [thing("t", "login"), thing("u", "app")]),
      b: folder("b", [thing("t", "app"), thing("v", "app")], {}, {
        main: link("a", "b", ["a/t"], ["b/t"]),
        "not-open": link("a", "b", ["a/u"], ["b/t"]),
        other: link("a", "b", ["a/t"], ["b/v"], [], { type: "token" }),
        same: link(["a", "c"], "b", ["a/t", "c/t"], ["b/t", "b/v"], [], { evidence: [evidence(["link"], { for: "a" }), evidence(["link"], { for: "c" })] }),
        "of-c": link("c", "b", ["c/t"], ["b/t"]),
      }),
      c: folder("c", [thing("t", "login")]),
    }),
  );
  const lines = b.run().result.details(b.product("a"), "login").lines;
  const of = (id: string) => linkGroups(b.model, lines).find((g) => g.links[0]!.link === b.ids.links.indexOf(id))?.links.map((l) => b.ids.links[l.link]) ?? [];
  assert.deepEqual(of("b/main"), ["b/main", "b/same"]);
  assert.deepEqual(of("b/other"), ["b/other", "b/same"]);
});

test("the words of a link", () => {
  assert.equal(linkPhrase("sso", "Google Workspace", "GitHub"), "Google Workspace is the sign-in for GitHub");
  assert.equal(linkPhrase("email-reset", "Google Workspace", "GitHub"), "GitHub uses a Google Workspace mailbox");
  assert.equal(linkPhrase("token", "GitHub", "AWS"), "a key for AWS is stored in GitHub");
  assert.equal(linkPhrase("same-account", "Google Workspace", "Google Cloud"), "Google Cloud uses your Google Workspace organization");
  for (const type of ["oauth-app", "workload-identity", "webhook"] as const) assert.equal(linkPhrase(type, "Cursor", "AWS"), "Cursor is connected to AWS");
  assert.equal(ifLinks(["a is b", "c uses this mailbox", "a is b"]), "If a is b or if c uses this mailbox");
  assert.equal(ifLinks(["a", "b", "c", "d"]), "If a or if b or in 2 other ways");
});

test("the title of the line that protects the sign-in", () => {
  assert.equal(signInTitle(["AWS"]), "Protect the sign-in for AWS");
  assert.equal(signInTitle(["AWS", "GitHub"]), "Protect the sign-in for AWS and GitHub");
  assert.equal(signInTitle(["AWS", "GitHub", "Azure"]), "Protect the sign-in for AWS, GitHub and Azure");
  assert.equal(signInTitle(["AWS", "GitHub", "Azure", "Cursor", "DigitalOcean"]), "Protect the sign-in for AWS, GitHub and 3 more");
});

test("short names", () => {
  assert.equal(shortName("GitHub (with Actions, Packages and Codespaces)"), "GitHub");
  assert.equal(shortName("Amazon Web Services (AWS)"), "AWS");
  assert.equal(shortName("Expo (EAS)"), "Expo (EAS)", "not its first letters");
});

test("a line says in some setups if what leads to it isn't there for everybody", () => {
  const result = analyze(real.model, ["entra", "azure"].map(at));
  const { lines } = result.details(at("entra"), "staff");
  const line = (id: string) => lines.find((l) => real.ids.things[l.thing] === id)!;
  // Azure's owner can do this by default, but only a coworker who is Global Administrator gets there.
  assert.equal(real.model.things[line("azure/login-grant").thing]!.when, "default");
  assert.equal(inSomeSetups(real.model, line("azure/login-grant")), true);
  assert.equal(inSomeSetups(real.model, line("entra/staff-account")), false);
  // Two links with the same title are one group.
  const groups = linkGroups(real.model, lines);
  assert.deepEqual(groups.map((g) => [g.title, g.links.length, g.lines.length]), [["If Microsoft Azure uses your Microsoft Entra ID organization", 2, 3]]);
});

test("a chain names each product once", () => {
  const result = analyze(real.model, ["google-workspace", "github", "aws"].map(at));
  const titles = linkGroups(real.model, result.details(at("google-workspace"), "login").lines).map((g) => g.title);
  assert.ok(titles.includes("Through GitHub, if it is connected to AWS"), titles.join(" | "));
  assert.ok(titles.includes("Through GitHub, if a key for AWS is stored there"), titles.join(" | "));
  assert.equal(new Set(titles).size, titles.length);
});

test("the marks of settings, and their order", () => {
  const setting = (id: string) => real.ids.settings.indexOf(id);
  const marks = settingMarks(real.model);
  assert.deepEqual(marks([setting("github/require-2fa")]), ["Can cut off access", "Organizations only"]);
  assert.deepEqual(marks([setting("google-workspace/require-2-step")]), ["Can cut off access"], "every setting there is for organizations");
  const result = analyze(real.model, [at("google-workspace")]);
  const order = settingOrder(real.model, result).map((s) => real.ids.settings[s]);
  assert.deepEqual(order.slice(0, 3), ["google-workspace/second-super-admin", "google-workspace/require-2-step", "google-workspace/separate-admin-account"]);
  assert.equal(order.at(-1), "google-workspace/cloud-session-length");
  assert.equal(order.length, real.model.settings.filter((s) => s.product === at("google-workspace")).length);
  const steps = firstSteps(real.model, result).map((s) => (s.kind === "change" ? s.someSetups : null));
  assert.deepEqual(steps, [null, false, true, true, true]);
});

test("a way in through a third product is named too, and so is a way that is left after the changes", () => {
  const result = analyze(real.model, ["google-workspace", "github", "digitalocean"].map(at));
  const titles = linkGroups(real.model, result.details(at("google-workspace"), "login").lines).map((g) => g.title);
  assert.ok(titles.includes("If Google Workspace is the sign-in for DigitalOcean or if GitHub is the sign-in for DigitalOcean"), titles.join(" | "));
  const text = "After the changes it is still reached ";
  const line = { thing: 0, after: "full", paidOnly: false, path: [], smaller: [] } as const;
  assert.equal(otherWay(real.model, real.texts, { ...line, path: [], afterPath: [], smaller: [] }), null);
  assert.equal(otherWay(real.model, real.texts, { ...line, path: [{ link: 0, via: 0 }], afterPath: [], smaller: [] }), `${text}directly.`);
  assert.ok(otherWay(real.model, real.texts, { ...line, path: [], afterPath: [{ link: 0, via: 0 }], smaller: [] })!.startsWith(`${text}this way: If `));
});

/** Two made-up products that share three switches: "m" names those of "n" with same_as. */
function shared() {
  const own = (other?: string) => (other ? { same_as: other } : {});
  const admin = (product: string, other?: string) => ({
    back: entry(`Back ${product}`, { effect: "recovery", ...own(other && `${other}/back`) }),
    mfa: entry(`Second step ${product}`, { lockout: "People can be locked out", ...own(other && `${other}/mfa`) }),
    sep: setting(`Separate account ${product}`, [removed("admin")], own(other && `${other}/sep`)),
  });
  const things = [thing("admin", "login", { whole: true }), thing("x", "login")];
  const to = (from: string, into: string) => link(from, into, [`${from}/admin`], [`${into}/admin`], [{ settings: [`${from}/sep`], limits: [removed(`${into}/admin`)] }]);
  return make({
    m: folder("m", things, { ...admin("m", "n"), "a-other": setting("Other", [smaller("x")]) }, { in: to("n", "m") }),
    n: folder("n", things, admin("n"), { in: to("m", "n") }),
  });
}

test("two settings that are one change are one line, and count what both change", () => {
  const b = build(shared());
  assert.deepEqual(named(b, ["m", "n"]), [
    ["sign-in", "n/back", "n/mfa"],
    ["change", "n/sep"],
    ["change", "m/a-other"],
  ]);
  // Both administrators' lines in both lists: each line needs both settings, for itself and the link.
  assert.deepEqual(b.run().ranking()[0], ["n/sep", 4, 4, 0]);

  const { result } = b.run();
  const signIn = firstSteps(b.model, result)[0]!;
  assert.ok(signIn.kind === "sign-in");
  assert.deepEqual(signInNames(b.model, result, signIn.settings), ["m", "n"], "the one line protects both");
  // Every setting keeps both, each at the place of the shared entry.
  const order = settingOrder(b.model, result).map((s) => b.ids.settings[s]!);
  assert.deepEqual(order.filter((id) => id.startsWith("m/")), ["m/back", "m/mfa", "m/sep", "m/a-other"]);
  assert.deepEqual(order.filter((id) => id.startsWith("n/")), ["n/back", "n/mfa", "n/sep"]);
});

test("with one of the two products, a shared setting is like any other", () => {
  const b = build(shared());
  assert.deepEqual(named(b, ["m"]), [
    ["sign-in", "m/back", "m/mfa"],
    ["change", "m/sep"],
    ["change", "m/a-other"],
  ]);
  assert.deepEqual(named(b, ["n"]), [
    ["sign-in", "n/back", "n/mfa"],
    ["change", "n/sep"],
  ]);
});

test("same_as leaves the reach as it is", () => {
  const plain = shared();
  for (const s of Object.values(plain.products.m!.settings)) delete (s as { same_as?: string }).same_as;
  assert.deepEqual(build(shared()).run().counts(), build(plain).run().counts());
});

test("the copy shows a shared change once in Do these first, and both under Every setting", () => {
  const b = build(shared());
  const copy = resultsMarkdown(b.model, b.texts, b.run().result, "https://example.com");
  const [top, rest] = copy.split("## What an attacker could reach") as [string, string];
  assert.equal(top.split("Separate account n").length, 2);
  assert.ok(!top.includes("Separate account m") && !top.includes("Second step m"), top);
  const every = rest.split("## Every setting")[1]!;
  for (const name of ["Separate account m", "Separate account n", "Second step m", "Second step n"]) assert.ok(every.includes(`- [ ] ${name}`), name);
});
