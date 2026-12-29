import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "./helpers/build.ts";
import { coveredOnly, buildModel } from "../lib/model.ts";
import { validateData, type RawData } from "../lib/load.ts";
import { categories, evidence, exampleData, folder, link, listEntry, setting, thing } from "./helpers/example.ts";

const removed = (t: string) => ({ thing: t, to: "removed" });
const smaller = (t: string) => ({ thing: t, to: { smaller: `Some of ${t} stays` } });

function make(products: RawData["products"], uncovered: string[] = []): RawData {
  const ids = [...Object.keys(products), ...uncovered].sort();
  return {
    list: ids.map((id, i) => listEntry(id, `0${i}`, uncovered.includes(id) ? { status: "not-yet" } : {})),
    categories,
    products,
  };
}

test("worked example: the reach table", () => {
  const r = build(exampleData()).run();
  assert.deepEqual(r.counts(), {
    "google-workspace login": [4, 1, 0],
    "github login": [2, 2, 1],
    "github staff": [2, 2, 2],
    "aws app": [1, 1, 1],
  });
  const ws = r.lines("google-workspace", "login");
  assert.deepEqual(Object.fromEntries(Object.entries(ws).map(([k, v]) => [k, v.after])), {
    "google-workspace/login-account": "full",
    "google-workspace/login-admin": "gone",
    "github/login-code": "gone",
    "aws/app-role": "gone",
  });
  assert.deepEqual(ws["aws/app-role"]!.path, ["github/from-google-workspace", "aws/from-github"]);
  const gh = r.lines("github", "login");
  assert.equal(gh["github/login-code"]!.after, "full");
  assert.equal(gh["aws/app-role"]!.after, "smaller");
  assert.equal(gh["aws/app-role"]!.smaller.length, 1);
  const staff = r.lines("github", "staff");
  assert.equal(staff["github/staff-main-branch"]!.after, "smaller");
  assert.equal(staff["github/staff-main-branch"]!.paidOnly, true);
  assert.equal(staff["aws/app-role"]!.paidOnly, false);
  assert.equal(r.lines("aws", "app")["aws/app-role"]!.after, "smaller");
});

test("worked example: the ranking", () => {
  const r = build(exampleData()).run();
  assert.deepEqual(r.ranking(), [
    ["google-workspace/separate-admin-account", 1, 1, 0],
    ["github/require-2fa", 1, 1, 0],
    ["aws/name-the-outside-system", 0, 0, 4],
    ["github/main-branch-rules", 0, 0, 1],
  ]);
  assert.deepEqual(r.result.ranking.map((c) => [c.paid, c.lockout]), [[false, false], [false, true], [false, false], [true, false]]);
});

test("products are ordered by the longest before list, then by name", () => {
  const b = build(exampleData());
  const r = b.run();
  assert.deepEqual(r.result.covered.map((i) => b.model.products[i]!.id), ["google-workspace", "github", "aws"]);
  assert.deepEqual(r.result.lists.map((l) => l.product), [r.result.covered[0], r.result.covered[1], r.result.covered[1], r.result.covered[2]]);
});

test("none, one, unlinked, mixed", () => {
  const b = build(exampleData());
  assert.deepEqual(b.run([]).result.lists, []);
  assert.deepEqual(b.run([]).ranking(), []);
  assert.deepEqual(b.run(["github"]).counts(), { "github login": [1, 1, 0], "github staff": [1, 1, 1] });
  assert.deepEqual(Object.keys(b.run(["google-workspace", "aws"]).counts()), ["google-workspace login", "aws app"]);
});

test("a chain stops where the next link's need isn't met", () => {
  const b = build(
    make({
      a: folder("a", [thing("t", "key")]),
      b: folder("b", [thing("given", "app"), thing("other", "app")], {}, { in: link("a", "b", ["a/t"], ["b/given"]) }),
      c: folder("c", [thing("t", "app")], {}, { in: link("b", "c", ["b/other"], ["c/t"]) }),
    }),
  );
  assert.deepEqual(b.run().counts()["a key"], [2, 2, 0]);
});

test("cycles end, and the larger of two arrivals counts", () => {
  const data = make({
    a: folder("a", [thing("t", "login")], { s: setting("s", [removed("t")]) }, { back: link("b", "a", ["b/t"], ["a/t"]) }),
    b: folder("b", [thing("t", "login")], {}, { in: link("a", "b", ["a/t"], ["b/t"]) }),
  });
  const r = build(data).run();
  // a/t is removed from a's own list, so nothing is left to use the link with.
  assert.deepEqual(r.counts()["a login"], [2, 0, 0]);
  // From b it comes back by the link, which a's own setting doesn't cut.
  assert.deepEqual(r.counts()["b login"], [2, 2, 0]);
});

test("one shortest path, and the link ID that sorts first on a tie", () => {
  const b = build(
    make({
      a: folder("a", [thing("t", "login")]),
      b: folder("b", [thing("t", "app")], {}, { z: link("a", "b", ["a/t"], ["b/t"]) }),
      c: folder("c", [thing("t", "app")], {}, { a: link("a", "c", ["a/t"], ["c/t"]) }),
      d: folder("d", [thing("t", "app")], {}, { "via-b": link("b", "d", ["b/t"], ["d/t"]), "via-c": link("c", "d", ["c/t"], ["d/t"]) }),
      e: folder("e", [thing("t", "app")], {}, { long: link("d", "e", ["d/t"], ["e/t"]), short: link("a", "e", ["a/t"], ["e/t"]) }),
    }),
  );
  const lines = b.run().lines("a", "login");
  // Paths are compared from their first link: b/z sorts before c/a.
  assert.deepEqual(lines["d/t"]!.path, ["b/z", "d/via-b"]);
  assert.deepEqual(lines["e/t"]!.path, ["e/short"]);
});

test("a full thing shows the path that brings it in full", () => {
  const b = build(
    make({
      a: folder("a", [thing("t", "login")], {}),
      b: folder("b", [thing("t", "app")], {}, { in: link("a", "b", ["a/t"], ["b/t"]) }),
      c: folder("c", [thing("t", "app")], { s: setting("s", [], { effect: "entry" }) }, {
        direct: link("a", "c", ["a/t"], ["c/t"], [{ settings: ["c/s"], limits: [smaller("c/t")] }]),
        long: link("b", "c", ["b/t"], ["c/t"]),
      }),
    }),
  );
  const line = b.run().lines("a", "login")["c/t"]!;
  assert.equal(line.after, "full");
  assert.deepEqual(line.path, ["c/direct"]);
  assert.deepEqual(line.afterPath, ["b/in", "c/long"]);
});

test("a thing can't be removed while one that restores it stays", () => {
  const things = [thing("data", "login"), thing("grant", "login", { whole: true, restores: ["data"] })];
  const only = build(make({ a: folder("a", things, { s: setting("s", [removed("data")]) }) })).run();
  assert.deepEqual(only.counts()["a login"], [2, 2, 0]);
  assert.deepEqual(only.ranking(), []);
  const both = build(make({ a: folder("a", things, { s: setting("s", [removed("data")]), g: setting("g", [removed("grant")]) }) })).run();
  assert.deepEqual(both.counts()["a login"], [2, 0, 0]);
  assert.deepEqual(both.ranking(), [["a/g", 1, 1, 0]]);
  const one = build(make({ a: folder("a", things, { s: setting("s", [removed("data"), removed("grant")]) }) })).run();
  assert.deepEqual(one.ranking(), [["a/s", 1, 2, 0]]);
});

test("settings that only work together stand as one entry", () => {
  const r = build(
    make({
      a: folder("a", [thing("root", "login", { whole: true }), thing("all", "login", { whole: true }), thing("sso", "login")], {
        "stop-root": setting("Stop root", [removed("root")]),
        narrow: setting("Narrow", [{ ...smaller("all"), with: ["stop-root"] }, smaller("sso")]),
      }),
    }),
  ).run();
  assert.deepEqual(r.counts()["a login"], [3, 2, 2]);
  assert.deepEqual(r.ranking(), [
    ["a/stop-root", 1, 1, 0],
    // Only what neither does alone.
    ["a/narrow + a/stop-root", 1, 0, 1],
    ["a/narrow", 0, 0, 1],
  ]);
});

test("a joint cut needs every setting, from either end of the link", () => {
  const data = make({
    a: folder("a", [thing("t", "login")], { x: setting("x", [], { effect: "entry" }) }),
    b: folder("b", [thing("t", "app")], { y: setting("y", [], { effect: "entry" }) }, {
      in: link("a", "b", ["a/t"], ["b/t"], [{ settings: ["a/x", "b/y"], limits: [removed("b/t")] }]),
    }),
  });
  const r = build(data).run();
  assert.deepEqual(r.counts()["a login"], [2, 1, 0]);
  assert.deepEqual(r.ranking(), [["a/x + b/y", 0, 1, 0]]);
});

test("a line counts only if every source of it in that list is changed", () => {
  const data = make({
    a: folder("a", [thing("t", "login")]),
    b: folder("b", [thing("t", "app")], { s: setting("s", [removed("t")], { undo: undefined }) }, { in: link("a", "b", ["a/t"], ["b/t"]) }),
  });
  const r = build(data).run();
  // In a's list b/t comes by the link, which s doesn't cut. Only b's own list counts.
  assert.deepEqual(r.ranking(), [["b/s", 0, 1, 0]]);
});

test("a line of which more would stay without paid changes is marked", () => {
  const paid = { plan: { needs: "paid", note: "Paid" } };
  const b = build(
    make({
      a: folder("a", [thing("x", "login"), thing("y", "login"), thing("z", "login")], {
        p: setting("p", [removed("x"), removed("y")], paid),
        f: setting("f", [smaller("y"), smaller("z")]),
        q: setting("q", [smaller("z")], paid),
      }),
    }),
  );
  const lines = b.run().lines("a", "login");
  assert.equal(lines["a/x"]!.paidOnly, true);
  assert.equal(lines["a/y"]!.paidOnly, true, "free changes only make it smaller");
  assert.equal(lines["a/z"]!.paidOnly, false);
});

test("uncovered products, and the links and group members that need them, are left out", () => {
  const raw = make(
    {
      a: folder("a", [thing("t", "login")], {}, {
        out: link("a", "x", ["a/t"], []),
        in: link("x", "a", [], ["a/t"]),
        none: link(["x", "y"], "a", [], ["a/t"], [], { evidence: [evidence(["link"], { for: "x" }), evidence(["link"], { for: "y" })] }),
      }),
      b: folder("b", [thing("t", "app")], {}, {
        group: link(["x", "a"], "b", ["a/t"], ["b/t"], [], { evidence: [evidence(["link"], { for: "x" }), evidence(["link"], { for: "a" })] }),
      }),
    },
    ["x", "y"],
  );
  const data = validateData(raw);
  const only = coveredOnly(data);
  assert.deepEqual(only.list.map((p) => p.id), ["a", "b"]);
  assert.deepEqual(only.categories, data.categories);
  assert.deepEqual(only.products.map((p) => [p.id, p.links.map((l) => [l.id, [l.from].flat()])]), [
    ["a", []],
    ["b", [["group", ["a"]]]],
  ]);
  assert.equal(data.list.length, 4, "the loaded data keeps every product");
  assert.equal(data.products[0]!.links.length, 3);

  const { model, texts, ids } = buildModel(data);
  assert.deepEqual(model.products.map((p) => p.id), ["a", "b"]);
  assert.equal(texts.products.length, 2);
  assert.deepEqual(ids.links, ["b/group"]);
  assert.deepEqual(model.links.map((l) => [l.from, l.to]), [[[0], 1]]);
});

test("the model says who a product is for", () => {
  const raw = exampleData();
  (raw.list as { who_for?: string }[])[0]!.who_for = "Company accounts";
  assert.deepEqual(build(raw).model.products.map((p) => [p.id, p.whoFor]), [["google-workspace", "Company accounts"], ["github", null], ["aws", null]]);
});

/** A small repeatable random generator. */
function random(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

test("after is never larger than before, and matches a plain version, on random graphs with cycles", () => {
  for (let seed = 1; seed <= 150; seed++) {
    const next = random(seed);
    const pick = <T>(list: T[]) => list[Math.floor(next() * list.length)]!;
    const names = ["a", "b", "c", "d", "e"].slice(0, 2 + Math.floor(next() * 4));
    const local = ["p", "q", "r"];
    const limit = (t: string) => (next() < 0.5 ? removed(t) : smaller(t));
    const products: RawData["products"] = {};
    for (const id of names) {
      const things = local.map((t, i) =>
        thing(t, pick(["login", "key"]), next() < 0.3 ? { restores: [local[(i + 1) % 3]!] } : {}),
      );
      products[id] = folder(id, things, {
        s: setting("s", [limit(pick(local))]),
        u: setting("u", [{ ...limit(pick(local)), with: ["s"] }]),
        e: setting("e", [], { effect: "entry" }),
      });
    }
    for (const id of names) {
      for (let i = 0; i < 2; i++) {
        const from = pick(names.filter((n) => n !== id));
        const gives = `${id}/${pick(local)}`;
        products[id]!.links[`l${i}`] = link(from, id, [`${from}/${pick(local)}`], [gives], [{ settings: [`${id}/e`], limits: [limit(gives)] }]);
      }
    }
    const b = build(make(products));
    const r = b.run();
    for (const l of r.result.lists) {
      assert.ok(l.after <= l.before && l.smaller <= l.after, `seed ${seed}`);
      const lines = r.result.details(l.product, l.way).lines;
      assert.equal(lines.length, l.before, `seed ${seed}`);
      assert.equal(lines.filter((x) => x.after !== "gone").length, l.after, `seed ${seed}`);
      assert.equal(lines.filter((x) => x.after === "smaller").length, l.smaller, `seed ${seed}`);
      for (const x of lines) assert.equal(x.after === "gone", x.afterPath === null, `seed ${seed}`);
    }
    const plain = byRepeating(products);
    for (const l of r.result.lists) {
      const key = `${b.model.products[l.product]!.id} ${l.way}`;
      assert.deepEqual([l.before, l.after, l.smaller], plain[key], `seed ${seed}, ${key}`);
    }
    const total = r.result.lists.reduce((n, l) => n + l.before, 0);
    for (const c of r.result.ranking) assert.ok(c.removed + c.smaller <= total && c.whole <= c.removed + c.smaller, `seed ${seed}`);
  }
});

/** The reach rule as SPEC.md section 3 says it: one list at a time, repeated until nothing changes. */
function byRepeating(products: RawData["products"]): Record<string, number[]> {
  type Item = { id: string; way: string; restores?: string[] };
  type Limit = { thing: string; to: unknown; with?: string[] };
  type Files = { product: { things: Item[] }; settings: Record<string, { limits: Limit[] }>; links: Record<string, { needs: string[]; gives: string[]; cuts: { limits: Limit[] }[] }> };
  const all = Object.entries(products as unknown as Record<string, Files>);
  const things = all.flatMap(([p, f]) => f.product.things.map((t) => ({ id: `${p}/${t.id}`, list: `${p} ${t.way}`, restores: (t.restores ?? []).map((r) => `${p}/${r}`) })));
  const links = all.flatMap(([, f]) => Object.values(f.links));
  const own = new Map<string, Limit[]>();
  for (const [p, f] of all) for (const s of Object.values(f.settings)) for (const l of s.limits) own.set(`${p}/${l.thing}`, [...(own.get(`${p}/${l.thing}`) ?? []), l]);
  const reach = (list: string, changed: boolean) => {
    const state = new Map<string, "full" | "smaller">();
    const add = (id: string, limits: Limit[]) => {
      const on = changed ? limits : [];
      const restored = things.some((t) => t.restores.includes(id) && state.has(t.id));
      if (on.some((l) => l.to === "removed") && !restored) return;
      const next = on.some((l) => l.to !== "removed") ? "smaller" : "full";
      if (state.get(id) !== "full") state.set(id, next);
    };
    for (let last = ""; last !== JSON.stringify([...state]); ) {
      last = JSON.stringify([...state]);
      for (const t of things) if (t.list === list) add(t.id, own.get(t.id) ?? []);
      for (const l of links) if (l.needs.some((n) => state.has(n))) for (const g of l.gives) add(g, l.cuts.flatMap((c) => c.limits.filter((x) => x.thing === g)));
    }
    return [...state.values()];
  };
  return Object.fromEntries([...new Set(things.map((t) => t.list))].map((list) => [list, [reach(list, false).length, reach(list, true).length, reach(list, true).filter((s) => s === "smaller").length]]));
}
