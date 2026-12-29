/** The shape of every data file. Rules that need more than one file are in load.ts. */
import { z } from "zod";

const text = z.string().trim().min(1);
const localId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "IDs are lower case letters, digits and hyphens");
const fullId = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'must be "product/name"');
const address = z.url({ protocol: /^https?$/ });

export const WAYS = ["login", "key", "app", "staff"] as const;

/** What a piece of evidence can back. Each shown field of a file needs one of its own kind (lib/sources.ts). */
export const SUPPORTS = ["reach", "limit", "default", "recommendation", "plan", "lockout", "link", "who", "existing", "could_break", "way_back", "check", "undo"] as const;

/** Fields that may hold our own reasoning or advice, if marked in `ours` and linked to the page it rests on. */
export const OURS_FIELDS = ["lockout", "could_break", "way_back", "existing", "check"] as const;

export const evidenceSchema = z.strictObject({
  supports: z.array(z.enum(SUPPORTS)).min(1),
  /** The exact words. Left out for a link-only source: the page is named and linked, nothing is quoted. */
  quote: text.optional(),
  /** For a link-only source: the heading of the page that the claim sits under, so a checker can find it. */
  where: text.optional(),
  from: z.enum(["vendor", "vendor-files", "us-government", "checker"]),
  source_name: text,
  url: address,
  read: z.iso.date(),
  repo: z
    .strictObject({
      /** "owner/name" on GitHub, if url is the readable page made from the file. */
      repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'must be "owner/name"').optional(),
      file: text,
      commit: z.string().regex(/^[0-9a-f]{40}$/, "must be the full commit hash"),
      lines: z.tuple([z.int().positive(), z.int().positive()]).optional(),
    })
    .optional(),
  limits: z.array(z.string().min(1)).min(1).optional(),
  for: localId.optional(),
});

const evidence = z.array(evidenceSchema).min(1);

export const thingSchema = z.strictObject({
  id: localId,
  way: z.enum(WAYS),
  text,
  whole: z.literal(true).optional(),
  when: z.enum(["default", "older", "if-made"]),
  when_note: text.optional(),
  restores: z.array(localId).min(1).optional(),
  evidence,
});

export const productSchema = z.strictObject({
  id: localId,
  compromised: text.optional(),
  names_note: text.optional(),
  /** Backs names_note and open_files.leaves_open, with a "reach" entry. */
  evidence: evidence.optional(),
  open_files: z.strictObject({ repository: address, license: text, leaves_open: text }).optional(),
  things: z.array(thingSchema).min(1),
  links_note: text.optional(),
  settings_note: text.optional(),
});

const to = z.union([z.literal("removed"), z.strictObject({ smaller: text })]);

export const settingSchema = z.strictObject({
  name: text,
  effect: z.enum(["reach", "entry", "time", "recovery"]),
  limits: z.array(z.strictObject({ thing: localId, to, with: z.array(localId).min(1).optional() })),
  default: text,
  recommended: text,
  advice_from: z.enum(["vendor", "ours", "checker", "us-government"]),
  advice_label: text.optional(),
  plan: z.strictObject({ needs: z.enum(["none", "paid", "paid-for-private"]), note: text }),
  audience: z.enum(["everyone", "organizations"]),
  who: text,
  undo: text.optional(),
  existing: text,
  could_break: text,
  lockout: text.nullable(),
  way_back: text,
  check: text,
  /** Which of lockout, could_break, way_back, existing and check are our reading. Each still needs its own linked source. */
  ours: z.array(z.enum(OURS_FIELDS)).min(1).optional(),
  evidence,
  /** The same change in the vendor's product: "product/setting-name". */
  same_as: fullId.optional(),
});

export const linkSchema = z.strictObject({
  from: z.union([localId, z.array(localId).min(1)]),
  to: localId,
  type: z.enum(["oauth-app", "token", "sso", "workload-identity", "webhook", "same-account", "email-reset"]),
  needs: z.array(fullId),
  gives: z.array(fullId),
  cuts: z.array(
    z.strictObject({
      settings: z.array(fullId).min(1),
      limits: z.array(z.strictObject({ thing: fullId, to })).min(1),
    }),
  ),
  before: text,
  after: text,
  evidence,
});

export const listEntrySchema = z
  .strictObject({
    id: localId,
    code: z.string().regex(/^[0-9A-Za-z]{2}$/, "a code is two letters or digits"),
    name: text,
    other_names: z.array(text),
    vendor: text,
    category: localId,
    why: text,
    /** Who the product is for, if its name misleads. */
    who_for: text.optional(),
    class: z.enum(["A", "B", "C", "U"]),
    status: z.enum(["covered", "not-yet", "cannot"]),
    batch: z.int().positive().optional(),
    origin: z.enum(["docs", "open-files"]).optional(),
    reason: z.enum(["forbidden", "unclear"]).optional(),
  })
  .superRefine((p, ctx) => {
    if (p.status === "cannot" && !p.reason) ctx.addIssue(`${p.id}: "cannot" needs a reason`);
    if (p.status !== "cannot" && (!p.batch || !p.origin)) ctx.addIssue(`${p.id}: needs a batch and an origin`);
  });

export const categorySchema = z.strictObject({ id: localId, name: text, group: text, compromised: text });

export type Evidence = z.infer<typeof evidenceSchema>;
export type Thing = z.infer<typeof thingSchema>;
export type ProductInfo = z.infer<typeof productSchema>;
export type Setting = z.infer<typeof settingSchema> & { id: string };
export type Link = z.infer<typeof linkSchema> & { id: string };
export type ListEntry = z.infer<typeof listEntrySchema>;
export type Category = z.infer<typeof categorySchema>;
