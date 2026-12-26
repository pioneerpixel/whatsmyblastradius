/**
 * The reach rule (SPEC.md section 3) and the ranking rule (section 4). Pure, for
 * the browser.
 *
 * With hundreds of products there are thousands of lists, so they are worked out
 * together: each thing has one bit per list that says whether it is in it.
 */
import { WAYS, type Model, type Way } from "./model.ts";

export type State = "full" | "smaller" | "gone";

/** One link in a path, and the thing that was needed to use it. */
export interface Step {
  link: number;
  via: number;
}

/** Where the sentence about what stays is: texts.settings or texts.links. */
export type SmallerRef = { setting: number; limit: number } | { link: number; cut: number; limit: number };

export interface Line {
  thing: number;
  after: State;
  /** Without paid changes, more of this line would stay. */
  paidOnly: boolean;
  path: Step[];
  /** Null if out of reach. */
  afterPath: Step[] | null;
  smaller: SmallerRef[];
}

/** A link into a product that isn't covered. The chain stops there. */
export interface Note {
  link: number;
  path: Step[];
  /** Whether the list still has what the link needs after every change. */
  after: boolean;
}

export interface ListSummary {
  product: number;
  way: Way;
  /** Lines before, lines still reached after every change, and how many of those are smaller. */
  before: number;
  after: number;
  smaller: number;
}

/** One entry of the ranking: a setting, or settings that only work together. */
export interface Change {
  settings: number[];
  /** Lines about a whole account that are removed or made smaller. */
  whole: number;
  removed: number;
  smaller: number;
  paid: boolean;
  lockout: boolean;
  organizations: boolean;
}

export interface Analysis {
  chosen: number[];
  /** The chosen covered products, longest list first. */
  covered: number[];
  uncovered: number[];
  /** In the order of covered, then of ways in. */
  lists: ListSummary[];
  /** Pairs of chosen covered products without a link file, in either direction. */
  unlinkedPairs: number;
  /** Links from a chosen product that isn't covered into a chosen one. Their sentences stand alone. */
  standalone: number[];
  /** Every change that counts a line, best first. The page shows ten and offers the rest. */
  ranking: Change[];
  /** The lines of one list, worked out when asked for. */
  details(product: number, way: Way): { lines: Line[]; notes: Note[] };
}

/** What a set of settings does to one source of one thing. */
interface Effect {
  removed: boolean;
  smaller: boolean;
}

const byName = new Intl.Collator("en");
const NONE: Effect = { removed: false, smaller: false };

export function analyze(model: Model, selection: Iterable<number>): Analysis {
  let ranked: Change[] | undefined; // only worked out when read, so that the lists can be shown first

  const { things, settings, links, products } = model;
  const chosen = [...new Set(selection)].sort((a, b) => a - b);
  const isChosen = new Uint8Array(products.length);
  for (const p of chosen) isChosen[p] = 1;

  const thingsOf: number[][] = products.map(() => []);
  for (let t = 0; t < things.length; t++) thingsOf[things[t]!.product]!.push(t);
  const covered = chosen.filter((p) => products[p]!.status === "covered" && thingsOf[p]!.length);
  const uncovered = chosen.filter((p) => !covered.includes(p));
  const isCovered = new Uint8Array(products.length);
  for (const p of covered) isCovered[p] = 1;

  // Lists: one for each way in of each chosen product that has a thing for it.
  const lists: { product: number; way: Way }[] = [];
  const rootList = new Int32Array(things.length).fill(-1);
  for (const p of covered) {
    for (const way of WAYS) {
      const own = thingsOf[p]!.filter((t) => things[t]!.way === way);
      if (!own.length) continue;
      for (const t of own) rootList[t] = lists.length;
      lists.push({ product: p, way });
    }
  }
  const W = Math.ceil(lists.length / 32);

  // Links that can take part, and for each thing the links that give and need it.
  const gates: number[] = []; // links with chosen, covered things on both sides
  const stops: number[] = []; // links into a chosen product that isn't covered
  const standalone: number[] = [];
  const givers: number[][] = things.map(() => []);
  const needers: number[][] = things.map(() => []);
  for (let l = 0; l < links.length; l++) {
    const link = links[l]!;
    if (!isChosen[link.to]) continue;
    if (link.from.some((p) => isChosen[p] && !isCovered[p])) standalone.push(l);
    if (!link.from.some((p) => isCovered[p])) continue;
    if (!isCovered[link.to]) {
      stops.push(l);
      continue;
    }
    gates.push(l);
    for (const t of link.gives) givers[t]!.push(l);
    for (const t of link.needs) needers[t]!.push(l);
  }
  const active = covered.flatMap((p) => thingsOf[p]!);
  // For each thing, the things that can give it back.
  const restorers: number[][] = things.map(() => []);
  for (const t of active) for (const other of things[t]!.restores) restorers[other]!.push(t);

  const chosenSettings: number[] = [];
  for (let s = 0; s < settings.length; s++) if (isCovered[settings[s]!.product]) chosenSettings.push(s);

  /** What the settings that are on do to each thing: at home, and through each link. */
  function effects(on: Uint8Array) {
    const own = new Map<number, Effect>();
    const ownRefs = new Map<number, SmallerRef[]>();
    const through = new Map<number, Effect>(); // key: link * things.length + thing
    const linkRefs = new Map<number, SmallerRef[]>();
    const add = (map: Map<number, Effect>, refs: Map<number, SmallerRef[]>, key: number, removed: boolean, ref: SmallerRef) => {
      let effect = map.get(key);
      if (!effect) map.set(key, (effect = { removed: false, smaller: false }));
      if (removed) effect.removed = true;
      else {
        effect.smaller = true;
        const found = refs.get(key);
        if (found) found.push(ref);
        else refs.set(key, [ref]);
      }
    };
    for (const s of chosenSettings) {
      if (!on[s]) continue;
      settings[s]!.limits.forEach((limit, i) => {
        if (limit.with.every((other) => on[other])) add(own, ownRefs, limit.thing, limit.removed, { setting: s, limit: i });
      });
    }
    for (const l of gates) {
      links[l]!.cuts.forEach((cut, c) => {
        if (!cut.settings.every((s) => on[s])) return;
        cut.limits.forEach((limit, i) => add(through, linkRefs, l * things.length + limit.thing, limit.removed, { link: l, cut: c, limit: i }));
      });
    }
    return {
      own: (t: number) => own.get(t) ?? NONE,
      through: (l: number, t: number) => through.get(l * things.length + t) ?? NONE,
      ownRefs,
      linkRefs,
    };
  }

  /** The reach rule, for all lists at once. */
  function solve(on: Uint8Array) {
    const effect = effects(on);
    const has = new Int32Array(things.length * W);
    const full = new Int32Array(things.length * W);
    const act = new Int32Array(links.length * W); // lists in which a link is used
    // Links whose needs have grown. Queuing links, not things, delivers each once per wave.
    const queue: number[] = [];
    const queued = new Uint8Array(links.length);

    function grown(t: number) {
      for (const l of needers[t]!) {
        if (queued[l]) continue;
        queued[l] = 1;
        queue.push(l);
      }
      // Things that t restores may now stay after all.
      for (const g of things[t]!.restores) {
        deliverRoot(g);
        for (const l of givers[g]!) deliver(g, act, l * W, effect.through(l, g));
      }
    }

    /** Adds one source of thing t: the lists in `from` at `offset`. */
    function deliver(t: number, from: Int32Array, offset: number, e: Effect) {
      const row = t * W;
      let changed = 0;
      if (!e.removed && !e.smaller) {
        // By far the most common case, so without branches.
        for (let w = 0; w < W; w++) {
          const bits = from[offset + w]!;
          const old = has[row + w]!;
          changed |= bits & ~old;
          has[row + w] = old | bits;
          full[row + w] = full[row + w]! | bits;
        }
        if (changed) grown(t);
        return;
      }
      for (let w = 0; w < W; w++) {
        let bits = from[offset + w]!;
        // A removal holds unless something that restores the thing is in the same list.
        if (bits && e.removed) {
          let gate = 0;
          for (const r of restorers[t]!) gate |= has[r * W + w]!;
          bits &= gate;
        }
        if (!bits) continue;
        const old = has[row + w]!;
        changed |= bits & ~old;
        has[row + w] = old | bits;
        if (!e.smaller) full[row + w] = full[row + w]! | bits;
      }
      if (changed) grown(t);
    }

    function deliverRoot(t: number) {
      const list = rootList[t]!;
      const w = list >>> 5;
      // Kept in a local row: a delivery can lead to another one.
      const row = new Int32Array(W);
      row[w] = 1 << (list & 31);
      deliver(t, row, 0, effect.own(t));
    }

    /**
     * Everything that is reached without the removals, in one pass: things and links that lead to
     * each other form a group and are in the same lists, and a group comes after all groups that
     * lead to it (Tarjan's algorithm on the reversed graph, without recursion).
     */
    function closure() {
      const T = things.length;
      const index = new Int32Array(T + links.length);
      const low = new Int32Array(T + links.length);
      const groupOf = new Int32Array(T + links.length).fill(-1);
      const next = new Int32Array(T + links.length);
      const open: number[] = [];
      const work: number[] = [];
      const bits = new Int32Array(W);
      const merged = new Int32Array(T + links.length).fill(-1); // for a group, the last group it was added to
      const row = (node: number) => (node < T ? has : act);
      const at = (node: number) => (node < T ? node : node - T) * W;
      const before = (node: number) => (node < T ? givers[node]! : links[node - T]!.needs);
      /** The node before `node` at position i, or -1 if the link between them is removed. */
      const from = (node: number, i: number) => {
        if (node >= T) return links[node - T]!.needs[i]!;
        const l = givers[node]![i]!;
        return effect.through(l, node).removed ? -1 : T + l;
      };
      let count = 0;
      let groups = 0;
      const visit = (start: number) => {
        work.push(start);
        while (work.length) {
          const node = work.at(-1)!;
          if (!index[node]) {
            index[node] = low[node] = ++count;
            open.push(node);
          }
          let deeper = false;
          for (const n = before(node).length; next[node]! < n; ) {
            const other = from(node, next[node]!);
            if (other >= 0 && !index[other]) {
              work.push(other);
              deeper = true;
              break;
            }
            if (other >= 0 && groupOf[other]! < 0) low[node] = Math.min(low[node]!, low[other]!);
            next[node]!++;
          }
          if (deeper) continue;
          work.pop();
          if (low[node] !== index[node]) continue;
          // A finished group: its members are at the end of `open`.
          const members = open.splice(open.lastIndexOf(node));
          for (const m of members) groupOf[m] = groups;
          bits.fill(0);
          for (const m of members) {
            if (m < T && rootList[m]! >= 0 && !effect.own(m).removed) bits[rootList[m]! >>> 5]! |= 1 << (rootList[m]! & 31);
            for (let i = 0; i < before(m).length; i++) {
              const other = from(m, i);
              if (other < 0) continue;
              // All members of a group have the same row, so one of them is enough.
              const group = groupOf[other]!;
              if (group === groups || merged[group] === groups) continue;
              merged[group] = groups;
              const source = row(other);
              const offset = at(other);
              for (let w = 0; w < W; w++) bits[w] = bits[w]! | source[offset + w]!;
            }
          }
          for (const m of members) row(m).set(bits, at(m));
          groups++;
        }
      };
      for (const t of active) if (!index[t]) visit(t);
      for (const l of gates) if (!index[T + l]) visit(T + l);

      for (const t of active) {
        const own = effect.own(t);
        if (!own.removed && !own.smaller) full[t * W + (rootList[t]! >>> 5)]! |= 1 << (rootList[t]! & 31);
        for (const l of givers[t]!) {
          const e = effect.through(l, t);
          if (e.removed || e.smaller) continue;
          for (let w = 0; w < W; w++) full[t * W + w] = full[t * W + w]! | act[l * W + w]!;
        }
      }
    }

    closure();
    // Only removals that something else may undo are left. They can start new deliveries.
    for (const t of active) {
      if (!restorers[t]!.length) continue;
      if (effect.own(t).removed) deliverRoot(t);
      for (const l of givers[t]!) if (effect.through(l, t).removed) deliver(t, act, l * W, effect.through(l, t));
    }
    for (let head = 0; head < queue.length; head++) {
      const l = queue[head]!;
      queued[l] = 0;
      let grew = 0;
      for (const t of links[l]!.needs) {
        for (let w = 0; w < W; w++) {
          const at = l * W + w;
          const bits = has[t * W + w]!;
          grew |= bits & ~act[at]!;
          act[at] = act[at]! | bits;
        }
      }
      if (grew) for (const g of links[l]!.gives) deliver(g, act, l * W, effect.through(l, g));
    }
    return { has, full, act, effect };
  }

  const onOf = (keep: (s: number) => boolean) => {
    const on = new Uint8Array(settings.length);
    for (const s of chosenSettings) if (keep(s)) on[s] = 1;
    return on;
  };
  const before = solve(onOf(() => false));
  const after = solve(onOf(() => true));
  let freeSolved: ReturnType<typeof solve> | undefined; // only the paid mark needs it
  const free = () => (freeSolved ??= solve(onOf((s) => settings[s]!.plan === "none")));

  const bit = (bits: Int32Array, row: number, list: number) => (bits[row * W + (list >>> 5)]! & (1 << (list & 31))) !== 0;

  function count(bits: Int32Array, keep?: Int32Array) {
    // Adds 32 lists at a time: digit k of each list's total is a bit in digits[w * D + k].
    const D = 33 - Math.clz32(active.length);
    const digits = new Int32Array(W * D);
    for (const t of active) {
      for (let w = 0; w < W; w++) {
        let carry = bits[t * W + w]!;
        if (keep) carry &= ~keep[t * W + w]!;
        for (let at = w * D; carry; at++) {
          const old = digits[at]!;
          digits[at] = old ^ carry;
          carry &= old;
        }
      }
    }
    return lists.map((_, i) => {
      let total = 0;
      for (let k = 0; k < D; k++) total |= ((digits[(i >>> 5) * D + k]! >>> (i & 31)) & 1) << k;
      return total;
    });
  }
  const totalBefore = count(before.has);
  const totalAfter = count(after.has);
  const totalSmaller = count(after.has, after.full);

  const longest = new Map<number, number>();
  lists.forEach((l, i) => longest.set(l.product, Math.max(longest.get(l.product) ?? 0, totalBefore[i]!)));
  const order = [...covered].sort((a, b) => longest.get(b)! - longest.get(a)! || byName.compare(products[a]!.name, products[b]!.name));
  const rank = new Map(order.map((p, i) => [p, i]));
  const summaries = lists
    .map((l, i) => ({ ...l, before: totalBefore[i]!, after: totalAfter[i]!, smaller: totalSmaller[i]! }))
    .sort((a, b) => rank.get(a.product)! - rank.get(b.product)!);

  const linked = new Set<number>();
  for (const link of links) {
    if (!isCovered[link.to]) continue;
    for (const p of link.from) {
      if (isCovered[p] && p !== link.to) linked.add(Math.min(p, link.to) * products.length + Math.max(p, link.to));
    }
  }

  function ranking(): Change[] {
    // Every set of settings that can do something by being switched on.
    const sets = new Map<string, number[]>();
    const addSet = (members: number[]) => {
      if (!members.every((s) => isCovered[settings[s]!.product])) return;
      const sorted = [...new Set(members)].sort((a, b) => a - b);
      sets.set(sorted.join(), sorted);
    };
    for (const s of chosenSettings) {
      addSet([s]);
      for (const limit of settings[s]!.limits) if (limit.with.length) addSet([s, ...limit.with]);
    }
    const cutsOf = new Map<number, { link: number; cut: number }[]>();
    for (const l of gates) {
      links[l]!.cuts.forEach((cut, c) => {
        if (cut.settings.length > 1) addSet(cut.settings);
        for (const s of cut.settings) {
          const found = cutsOf.get(s);
          if (found) found.push({ link: l, cut: c });
          else cutsOf.set(s, [{ link: l, cut: c }]);
        }
      });
    }

    const out: Change[] = [];
    const on = new Uint8Array(settings.length);
    const untouched = new Int32Array(W);
    const notRemoved = new Int32Array(W);
    const notSmaller = new Int32Array(W);
    const noBlock = new Int32Array(W);
    type Row = { changed: Int32Array; removed: Int32Array; smaller: Int32Array };
    const shared: Row[] = [];
    const mark = (map: Map<number, Effect>, key: number, removed: boolean) => {
      const e = map.get(key) ?? { removed: false, smaller: false };
      if (removed) e.removed = true;
      else e.smaller = true;
      map.set(key, e);
    };
    /** The lines that these settings, switched on together, remove (removed) or change at all (changed). */
    const measure = (members: number[], pool: Row[]) => {
      for (const s of members) on[s] = 1;
      const own = new Map<number, Effect>();
      const through = new Map<number, Effect>();
      const touched = new Set<number>();
      for (const s of members) {
        for (const limit of settings[s]!.limits) {
          if (!limit.with.every((other) => on[other])) continue;
          mark(own, limit.thing, limit.removed);
          touched.add(limit.thing);
        }
        for (const { link, cut } of cutsOf.get(s) ?? []) {
          const c = links[link]!.cuts[cut]!;
          if (!c.settings.every((x) => on[x])) continue;
          for (const limit of c.limits) {
            mark(through, link * things.length + limit.thing, limit.removed);
            touched.add(limit.thing);
          }
        }
      }

      // For each touched thing, the lists in which every source of it is changed.
      const rows = [...touched].map((t, i) => {
        const { changed, removed, smaller } = (pool[i] ??= { changed: new Int32Array(W), removed: new Int32Array(W), smaller: new Int32Array(W) });
        // Lists in which a source stays as it is, isn't removed, and isn't made smaller.
        untouched.fill(0);
        notRemoved.fill(0);
        notSmaller.fill(0);
        const list = rootList[t]!;
        const e = own.get(t) ?? NONE;
        const bit = 1 << (list & 31);
        if (!e.removed && !e.smaller) untouched[list >>> 5]! |= bit;
        else {
          if (!e.removed) notRemoved[list >>> 5]! |= bit;
          if (!e.smaller) notSmaller[list >>> 5]! |= bit;
        }
        const act = before.act;
        for (const l of givers[t]!) {
          const offset = l * W;
          const e = through.get(l * things.length + t) ?? NONE;
          if (!e.removed && !e.smaller) for (let w = 0; w < W; w++) untouched[w] = untouched[w]! | act[offset + w]!;
          else {
            if (!e.removed) for (let w = 0; w < W; w++) notRemoved[w] = notRemoved[w]! | act[offset + w]!;
            if (!e.smaller) for (let w = 0; w < W; w++) notSmaller[w] = notSmaller[w]! | act[offset + w]!;
          }
        }
        for (let w = 0; w < W; w++) {
          const present = before.has[t * W + w]! & ~untouched[w]!;
          changed[w] = present;
          removed[w] = present & ~notRemoved[w]!;
          smaller[w] = present & ~notSmaller[w]!;
        }
        return { t, changed, removed, smaller };
      });

      // A removal doesn't count where something that restores the thing isn't removed.
      const byThing = new Map(rows.map((r) => [r.t, r]));
      const blocked = rows.map((r) => (restorers[r.t]!.length ? new Int32Array(W) : noBlock));
      let again = rows.some((r) => restorers[r.t]!.length);
      while (again) {
        again = false;
        rows.forEach((row, i) => {
          for (const r of restorers[row.t]!) {
            const other = byThing.get(r);
            for (let w = 0; w < W; w++) {
              const gone = other ? other.removed[w]! & ~blocked[rows.indexOf(other)]![w]! : 0;
              const next = (blocked[i]![w]! | (before.has[r * W + w]! & ~gone));
              if (next !== blocked[i]![w]) {
                blocked[i]![w] = next;
                again = true;
              }
            }
          }
        });
      }

      rows.forEach((row, i) => {
        for (let w = 0; w < W; w++) {
          const block = blocked[i]![w]!;
          row.removed[w] = row.removed[w]! & ~block;
          row.changed[w] = (row.changed[w]! & ~block) | (row.smaller[w]! & block);
        }
      });
      for (const s of members) on[s] = 0;
      return rows;
    };
    for (const members of sets.values()) {
      const rows = measure(members, members.length > 1 ? [] : shared);
      // A joint entry counts only what none of its parts does without the others.
      if (members.length > 1) {
        for (const part of sets.values()) {
          if (part.length >= members.length || !part.every((s) => members.includes(s))) continue;
          for (const alone of measure(part, [])) {
            const row = rows.find((x) => x.t === alone.t);
            if (!row) continue;
            for (let w = 0; w < W; w++) {
              row.removed[w] = row.removed[w]! & ~alone.removed[w]!;
              row.changed[w] = (row.changed[w]! & ~alone.changed[w]!) | row.removed[w]!;
            }
          }
        }
      }
      const change = { whole: 0, removed: 0, smaller: 0 };
      for (const row of rows) {
        for (let w = 0; w < W; w++) {
          const lines = ones(row.changed[w]!);
          const removed = ones(row.removed[w]!);
          change.removed += removed;
          change.smaller += lines - removed;
          if (things[row.t]!.whole) change.whole += lines;
        }
      }
      if (change.removed + change.smaller === 0) continue;
      out.push({
        settings: members,
        ...change,
        paid: members.some((s) => settings[s]!.plan !== "none"),
        lockout: members.some((s) => settings[s]!.lockout),
        organizations: members.some((s) => settings[s]!.audience === "organizations"),
      });
    }
    return out.sort(
      (a, b) =>
        b.whole - a.whole ||
        b.removed - a.removed ||
        b.smaller - a.smaller ||
        Number(a.paid) - Number(b.paid) ||
        Number(a.lockout) - Number(b.lockout) ||
        compare(a.settings, b.settings),
    );
  }

  /** The shortest paths of one list: level by level, and on a tie the link that sorts first. */
  function walk(list: number, result: ReturnType<typeof solve>) {
    const first = new Map<number, Step | null>(); // how a thing is first reached
    const whole = new Map<number, Step | null>(); // how it first arrives in full
    const used = new Set<number>();
    const delivers = (t: number, e: Effect) => !e.removed || restorers[t]!.some((r) => bit(result.has, r, list));

    let level: { thing: number; rank: number }[] = [];
    for (const t of active) {
      const e = result.effect.own(t);
      if (rootList[t] !== list || !delivers(t, e)) continue;
      first.set(t, null);
      if (!e.smaller) whole.set(t, null);
      level.push({ thing: t, rank: 0 });
    }
    while (level.length) {
      const found: { rank: number; link: number; via: number }[] = [];
      for (const { thing, rank } of level) {
        for (const l of needers[thing]!) if (!used.has(l)) found.push({ rank, link: l, via: thing });
      }
      found.sort((a, b) => a.rank - b.rank || a.link - b.link || a.via - b.via);
      level = [];
      found.forEach(({ link, via }, position) => {
        if (used.has(link)) return;
        used.add(link);
        for (const g of links[link]!.gives) {
          const e = result.effect.through(link, g);
          if (!delivers(g, e)) continue;
          if (!e.smaller && !whole.has(g)) whole.set(g, { link, via });
          if (first.has(g)) continue;
          first.set(g, { link, via });
          level.push({ thing: g, rank: position });
        }
      });
    }
    const path = (t: number, last = first.get(t)): Step[] => {
      const steps: Step[] = [];
      for (let step = last; step; step = first.get(step.via)) steps.push(step);
      return steps.reverse();
    };
    return { first, path, fullPath: (t: number) => path(t, whole.get(t)), used, delivers };
  }

  function details(product: number, way: Way) {
    const list = lists.findIndex((l) => l.product === product && l.way === way);
    if (list < 0) return { lines: [], notes: [] };
    const start = walk(list, before);
    const end = walk(list, after);
    const lines: Line[] = [...start.first.keys()].map((t) => {
      const state: State = !bit(after.has, t, list) ? "gone" : bit(after.full, t, list) ? "full" : "smaller";
      const refs: SmallerRef[] = [];
      if (state === "smaller") {
        if (rootList[t] === list && end.delivers(t, after.effect.own(t))) refs.push(...(after.effect.ownRefs.get(t) ?? []));
        for (const l of givers[t]!) {
          if (bit(after.act, l, list) && end.delivers(t, after.effect.through(l, t))) refs.push(...(after.effect.linkRefs.get(l * things.length + t) ?? []));
        }
      }
      return {
        thing: t,
        after: state,
        paidOnly: state === "gone" ? bit(free().has, t, list) : state === "smaller" && bit(free().full, t, list),
        path: start.path(t),
        afterPath: state === "gone" ? null : state === "full" ? end.fullPath(t) : end.path(t),
        smaller: refs,
      };
    });
    lines.sort((a, b) => a.path.length - b.path.length || Number(things[b.thing]!.whole) - Number(things[a.thing]!.whole) || a.thing - b.thing);

    const notes: Note[] = [];
    for (const l of stops) {
      let best: Step[] | null = null;
      for (const t of links[l]!.needs) {
        if (!start.first.has(t)) continue;
        const path = [...start.path(t), { link: l, via: t }];
        if (!best || path.length < best.length) best = path;
      }
      if (best) notes.push({ link: l, path: best, after: links[l]!.needs.some((t) => bit(after.has, t, list)) });
    }
    return { lines, notes };
  }

  return {
    chosen,
    covered: order,
    uncovered,
    lists: summaries,
    unlinkedPairs: (covered.length * (covered.length - 1)) / 2 - linked.size,
    standalone,
    get ranking() {
      return (ranked ??= ranking());
    },
    details,
  };
}

function ones(word: number): number {
  word -= (word >>> 1) & 0x55555555;
  word = (word & 0x33333333) + ((word >>> 2) & 0x33333333);
  return (((word + (word >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function compare(a: number[], b: number[]): number {
  for (let i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return a.length - b.length;
}
