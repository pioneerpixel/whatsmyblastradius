/** Made-up data for tests: the worked example of SPEC.md section 3, and small builders. */
import type { RawData } from "../../lib/load.ts";

export const COMMIT = "0123456789abcdef0123456789abcdef01234567";

export const evidence = (supports: string[], extra: Record<string, unknown> = {}) => ({
  supports,
  quote: "A made-up sentence for tests.",
  from: "vendor",
  source_name: "Example docs",
  url: "https://docs.example.com/page",
  read: "2026-12-01",
  ...extra,
});

export const thing = (id: string, way: string, extra: Record<string, unknown> = {}) => ({
  id,
  way,
  text: `Made-up thing ${id}`,
  when: "default",
  evidence: [evidence(["reach"])],
  ...extra,
});

export const setting = (name: string, limits: unknown[], extra: Record<string, unknown> = {}) => ({
  name,
  effect: "reach",
  limits,
  default: "Off",
  recommended: "On",
  advice_from: "vendor",
  plan: { needs: "none", note: "Every plan" },
  audience: "everyone",
  who: "An owner",
  undo: "A second person must agree",
  existing: "The vendor doesn't say",
  could_break: "The vendor doesn't say",
  lockout: null,
  way_back: "Switch it off",
  check: "Open the settings page",
  evidence: [evidence(["limit", "recommendation"])],
  ...extra,
});

export const link = (
  from: string | string[],
  to: string,
  needs: string[],
  gives: string[],
  cuts: unknown[] = [],
  extra: Record<string, unknown> = {},
) => ({
  from,
  to,
  type: "sso",
  needs,
  gives,
  cuts,
  before: `Before: ${[from].flat().join(" and ")} reaches ${to}.`,
  after: `After: ${[from].flat().join(" and ")} reaches less of ${to}.`,
  evidence: [evidence(["link", "limit"])],
  ...extra,
});

export const listEntry = (id: string, code: string, extra: Record<string, unknown> = {}) => ({
  id,
  code,
  name: id,
  other_names: [],
  vendor: "Example",
  category: "tools",
  why: "made up",
  class: "A",
  status: "covered",
  batch: 1,
  origin: "docs",
  ...extra,
});

export const categories = [{ id: "tools", name: "Tools", group: "Everyday work", compromised: "The owner" }];

export const folder = (id: string, things: unknown[], settings: Record<string, unknown> = {}, links: Record<string, unknown> = {}) => ({
  product: { id, things, settings_note: "The made-up source describes fewer." },
  settings,
  links,
});

export function exampleData(): RawData {
  return {
    list: [
      listEntry("google-workspace", "00", { name: "Google Workspace" }),
      listEntry("github", "01", { name: "GitHub" }),
      listEntry("aws", "02", { name: "AWS" }),
      listEntry("slack", "03", { name: "Slack", status: "not-yet" }),
    ],
    categories,
    products: {
      "google-workspace": folder(
        "google-workspace",
        [thing("login-account", "login"), thing("login-admin", "login", { whole: true })],
        { "separate-admin-account": setting("Use a separate administrator account", [{ thing: "login-admin", to: "removed" }]) },
      ),
      github: folder(
        "github",
        [thing("login-code", "login", { whole: true }), thing("staff-main-branch", "staff")],
        {
          "require-2fa": setting("Require a second sign-in step", [], { effect: "entry", undo: undefined, lockout: "People without it lose access" }),
          "main-branch-rules": setting("Protect the main branch", [{ thing: "staff-main-branch", to: { smaller: "Other branches stay" } }], {
            plan: { needs: "paid-for-private", note: "Paid for private projects" },
          }),
        },
        {
          "from-google-workspace": link("google-workspace", "github", ["google-workspace/login-account"], ["github/login-code"], [
            { settings: ["github/require-2fa"], limits: [{ thing: "github/login-code", to: "removed" }] },
          ]),
        },
      ),
      aws: folder(
        "aws",
        [thing("app-role", "app", { when: "if-made", when_note: "Only if somebody made a role" })],
        { "name-the-outside-system": setting("Name the outside system", [{ thing: "app-role", to: { smaller: "The named repository keeps it" } }], { undo: undefined }) },
        {
          "from-github": link("github", "aws", ["github/login-code", "github/staff-main-branch"], ["aws/app-role"], [
            { settings: ["aws/name-the-outside-system"], limits: [{ thing: "aws/app-role", to: { smaller: "Only the named repository" } }] },
          ]),
        },
      ),
    },
  };
}
