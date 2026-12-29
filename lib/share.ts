/** Shared links, SPEC.md section 6: "1." and then one two-character code per product. */

const VERSION = "1";

export interface Shared {
  /** Known codes, once each, in ascending order. */
  codes: string[];
  unknown: string[];
  oddLength: boolean;
  /** The version in the link, if it isn't one we know. */
  unknownVersion: string | null;
}

const ascending = (codes: Iterable<string>) => [...new Set(codes)].sort();

/** The part after "#". */
export const encodeShare = (codes: Iterable<string>): string => `${VERSION}.${ascending(codes).join("")}`;

export function decodeShare(hash: string, known: Iterable<string>): Shared {
  const text = hash.replace(/^#/, "");
  if (!text) return { codes: [], unknown: [], oddLength: false, unknownVersion: null };
  const dot = text.indexOf(".");
  const version = dot < 0 ? text : text.slice(0, dot);
  const body = dot < 0 ? "" : text.slice(dot + 1);
  const all = new Set(known);
  const codes = body.match(/../gs) ?? [];
  return {
    codes: ascending(codes.filter((c) => all.has(c))),
    unknown: ascending(codes.filter((c) => !all.has(c))),
    oddLength: body.length % 2 === 1,
    unknownVersion: version === VERSION ? null : version,
  };
}
