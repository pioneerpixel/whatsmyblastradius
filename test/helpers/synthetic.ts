/**
 * Made-up data for every product on the real list: by default 3 to 8 things,
 * 6 settings and 5 links each. It passes the same checks as real data and is
 * the same on every run. For size, speed and browser tests.
 */
import { readFileSync } from "node:fs";
import { validateData, type Loaded, type RawData } from "../../lib/load.ts";

export interface SyntheticOptions {
  /** How many products are covered. All by default. */
  covered?: number;
  settings?: number;
  links?: number;
  seed?: number;
}

export function syntheticRaw(options: SyntheticOptions = {}): RawData {
  const { settings = 6, links = 5 } = options;
  let seed = options.seed ?? 1;
  const next = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const whole = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));

  // Words made of syllables, picked with the uneven frequencies of real language.
  const syllables = "an ar at co de di en er es in le li ma me na ne on or ra re ri ro se si st ta te ti to un ve".split(" ");
  const words = Array.from({ length: 1500 }, () => Array.from({ length: whole(1, 4) }, () => syllables[whole(0, syllables.length - 1)]).join(""));
  const word = () => words[Math.floor(words.length ** next()) - 1] ?? words[0]!;
  const text = (min: number, max: number) => {
    const length = whole(min, max);
    let out = word();
    while (out.length < length) out += ` ${word()}`;
    return `${out[0]!.toUpperCase()}${out.slice(1)}.`;
  };

  const root = new URL("../../data/", import.meta.url);
  const read = (name: string) => JSON.parse(readFileSync(new URL(name, root), "utf8")) as Record<string, unknown>[];
  const covered = options.covered ?? Infinity;
  const list = read("list.json").map((p, i) => {
    const { reason: _, ...rest } = p;
    return i < covered ? { ...rest, class: "A", status: "covered", batch: (p.batch as number | undefined) ?? 60, origin: "docs" } : { ...p, status: p.status === "covered" ? "not-yet" : p.status };
  });
  const ids = read("list.json").slice(0, covered).map((p) => p.id as string);

  const evidence = (supports: string[]) => [
    { supports, quote: text(40, 120), from: "vendor", source_name: "Made-up docs", url: "https://docs.example.com/page", read: "2026-12-01" },
  ];
  const ways = ["login", "key", "app", "staff"];
  // Real data repeats itself: many vendors don't say, and one product has few roles and plans.
  const silent = (share: number, min: number, max: number) => (next() < share ? "The vendor doesn't say" : text(min, max));
  const things = new Map(
    ids.map((id) => [
      id,
      Array.from({ length: whole(3, 8) }, (_, i) => ({
        id: `thing-${i}`,
        way: i === 0 ? "login" : ways[whole(0, 3)]!,
        text: text(40, 90),
        ...(next() < 0.2 ? { whole: true } : {}),
        when: next() < 0.3 ? "if-made" : "default",
        when_note: undefined as string | undefined,
        evidence: evidence(["reach"]),
      })).map((t) => (t.when === "default" ? t : { ...t, when_note: text(30, 60) })),
    ]),
  );
  const some = (id: string, count: number) => {
    const all = things.get(id)!;
    const start = whole(0, all.length - 1);
    return Array.from({ length: Math.min(count, all.length) }, (_, i) => all[(start + i) % all.length]!.id);
  };
  const to = () => (next() < 0.5 ? "removed" : { smaller: text(40, 100) });

  const products: RawData["products"] = {};
  for (const id of ids) {
    const own: Record<string, unknown> = {};
    const who = [text(15, 40), text(15, 40)];
    const plans = ["Every plan", text(20, 60)];
    for (let s = 0; s < settings; s++) {
      const effect = s === settings - 1 ? "entry" : "reach";
      own[`setting-${s}`] = {
        name: text(30, 60),
        effect,
        limits: effect === "reach" ? some(id, whole(1, 2)).map((thing) => ({ thing, to: to(), ...(s === 1 && next() < 0.3 ? { with: ["setting-0"] } : {}) })) : [],
        default: text(10, 40),
        recommended: text(40, 100),
        advice_from: "ours",
        plan: { needs: next() < 0.25 ? "paid" : "none", note: plans[whole(0, 1)]! },
        audience: next() < 0.3 ? "organizations" : "everyone",
        who: who[whole(0, 1)]!,
        undo: text(40, 80),
        existing: silent(0.3, 30, 90),
        could_break: silent(0.4, 40, 140),
        lockout: null as string | null,
        way_back: silent(0.2, 30, 90),
        check: text(40, 90),
        evidence: evidence(["limit"]),
      };
      const made = own[`setting-${s}`] as { lockout: string | null; way_back: string };
      if (next() < 0.15) {
        made.lockout = text(40, 90);
        if (made.way_back === "The vendor doesn't say") made.way_back = text(30, 90);
      }
    }
    const connected: Record<string, unknown> = {};
    for (let l = 0; l < links; l++) {
      let from = id;
      while (from === id && ids.length > 1) from = ids[whole(0, ids.length - 1)]!;
      if (from === id) break;
      const gives = some(id, whole(1, 2)).map((t) => `${id}/${t}`);
      connected[`link-${l}`] = {
        from,
        to: id,
        type: "oauth-app",
        needs: some(from, whole(1, 3)).map((t) => `${from}/${t}`),
        gives,
        cuts: next() < 0.6 ? [{ settings: [`${id}/setting-${whole(0, settings - 1)}`], limits: [{ thing: gives[0], to: to() }] }] : [],
        before: text(80, 160),
        after: text(80, 160),
        evidence: evidence(["link", "limit"]),
      };
    }
    products[id] = { product: { id, things: things.get(id), settings_note: "Made-up data." }, settings: own, links: connected };
  }
  // Every category and name is real. JSON drops the unset fields.
  return JSON.parse(JSON.stringify({ list, categories: read("categories.json"), products })) as RawData;
}

export const syntheticData = (options: SyntheticOptions = {}): Loaded => validateData(syntheticRaw(options));
