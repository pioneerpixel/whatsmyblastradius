/**
 * The rule that every claim the site shows is backed: by a source of its own kind, or, in the
 * descriptive fields only, by the text "The vendor doesn't say". Pure; it reads loaded data and
 * names what is missing.
 */
import { quotedSentences, type Loaded } from "./load.ts";
import type { Evidence } from "./schema.ts";
import { isUnsaid } from "./words.ts";

const FROM_VENDOR = (e: Evidence) => e.from === "vendor" || e.from === "vendor-files";

type Tag = Evidence["supports"][number];

/** Kinds that need the vendor's exact words. The rest may be a link alone. */
const QUOTED = new Set<Tag>(["reach", "limit", "default", "recommendation"]);

/** A plan of "none" is no claim only when the note says that no page names a plan. */
const NO_PLAN = /\bnames? no (?:paid )?plans?\b/i;

/** One line per shown field that has no source of its kind: "data/products/x/settings/y.json: recommended". */
export function missingSources({ list, products }: Loaded): string[] {
  const missing: string[] = [];
  for (const product of products) {
    const base = `data/products/${product.id}`;
    const classB = list.find((p) => p.id === product.id)?.class === "B";

    interface Options {
      /** "The vendor doesn't say" is enough. Only the descriptive fields allow it. */
      unsaid?: boolean;
      /** Whose entry counts. The vendor's, unless said otherwise. */
      from?: (e: Evidence) => boolean;
      /** The thing a limit entry has to apply to. */
      thing?: string;
    }

    /** A shown field needs an entry with its tag, from the vendor, and with the vendor's words where the kind needs them. */
    const need = (file: string, field: string, text: string | null | undefined, evidence: Evidence[], tag: Tag, { unsaid = false, from = FROM_VENDOR, thing }: Options = {}) => {
      if (!text || (unsaid && isUnsaid(text))) return;
      // A class B vendor allows two quoted sentences. After that a link alone has to do.
      const spent = classB && quotedSentences(evidence) >= 2;
      const backs = (e: Evidence) =>
        e.supports.includes(tag) && from(e) && (!QUOTED.has(tag) || !!e.quote || (spent && e.from === "vendor")) && (!thing || !e.limits || e.limits.includes(thing));
      if (!evidence.some(backs)) missing.push(`${file}: ${field}`);
    };
    /**
     * A smaller state names a thing, so it needs a "limit" entry that applies to that thing. That entry
     * also covers the limit's "with" list. A removal is checked when the data loads (a quoted entry).
     */
    const needLimit = (file: string, limit: { thing: string; to: unknown }, evidence: Evidence[]) => {
      if (typeof limit.to !== "object" || limit.to === null) return;
      need(file, `limits[${limit.thing}]`, (limit.to as { smaller: string }).smaller, evidence, "limit", { thing: limit.thing });
    };

    const notes = product.info;
    const info = `${base}/product.json`;
    if (notes.names_note || notes.open_files) {
      const evidence = notes.evidence ?? [];
      need(info, "names_note", notes.names_note, evidence, "reach");
      need(info, "open_files.leaves_open", notes.open_files?.leaves_open, evidence, "reach");
    }
    for (const t of notes.things) {
      const file = `${info}#${t.id}`;
      need(file, "text", t.text, t.evidence, "reach");
      // The condition is part of the claim: where the line holds is a statement about its reach.
      need(file, "when_note", t.when_note, t.evidence, "reach");
    }

    for (const s of product.settings) {
      const file = `${base}/settings/${s.id}.json`;
      const advice = s.advice_from;
      need(file, "recommended", s.recommended, s.evidence, advice === "ours" ? "limit" : "recommendation", {
        from: advice === "vendor" ? FROM_VENDOR : advice === "ours" ? () => true : (e) => e.from === advice,
      });
      need(file, "default", s.default, s.evidence, "default", { unsaid: true });
      if (!(s.plan.needs === "none" && NO_PLAN.test(s.plan.note))) need(file, "plan", s.plan.note, s.evidence, "plan", { unsaid: true });
      need(file, "who", s.who, s.evidence, "who", { unsaid: true });
      need(file, "undo", s.undo, s.evidence, "undo");
      need(file, "existing", s.existing, s.evidence, "existing", { unsaid: true });
      need(file, "lockout", s.lockout, s.evidence, "lockout");
      need(file, "way_back", s.way_back, s.evidence, "way_back", { unsaid: true });
      need(file, "could_break", s.could_break, s.evidence, "could_break", { unsaid: true });
      need(file, "check", s.check, s.evidence, "check", { unsaid: true });
      for (const l of s.limits) needLimit(file, l, s.evidence);
    }

    for (const l of product.links) {
      const file = `${base}/links/${l.id}.json`;
      need(file, "before", l.before, l.evidence, "link");
      need(file, "after", l.after, l.evidence, "link");
      for (const cut of l.cuts) for (const x of cut.limits) needLimit(file, x, l.evidence);
    }
  }
  return missing;
}
