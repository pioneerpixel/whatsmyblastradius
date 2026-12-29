import assert from "node:assert/strict";
import { test } from "node:test";
import { brotliCompressSync, constants } from "node:zlib";
import { decodeBundle, makeBundle } from "../lib/bundle.ts";
import { analyze } from "../lib/engine.ts";
import { validateData, type RawData } from "../lib/load.ts";
import { resultsMarkdown } from "../lib/markdown.ts";
import { buildModel } from "../lib/model.ts";
import { ALWAYS_SAID, bannedWords, NO_GUARANTEE, promises, REACH_INTRO, STAFF_NOTE } from "../lib/words.ts";
import { build } from "./helpers/build.ts";
import { exampleData, link, setting } from "./helpers/example.ts";
import { syntheticData } from "./helpers/synthetic.ts";

const data = validateData(exampleData());

test("the two files give back what the engine takes", () => {
  const { model, texts } = buildModel(data);
  const files = makeBundle(data);
  const back = decodeBundle(files.reach, files.texts);
  assert.deepEqual(back.model, model);
  assert.deepEqual(back.texts, texts);
  assert.equal(decodeBundle(files.reach).texts, null);
});

test("no vendor quotes and no why in the files", () => {
  const files = makeBundle(data);
  for (const text of [files.reach, files.texts]) assert.ok(!/A made-up sentence|made up/.test(text));
});

const SITE = "https://example.com";
const TAGS = "utm_source=whatsmyblastradius&utm_medium=referral&utm_campaign=copy";
const markdown = (raw: RawData, chosen?: string[]) => {
  const made = build(raw);
  return resultsMarkdown(made.model, made.texts, made.run(chosen).result, SITE);
};

test("the results as Markdown", () => {
  const md = markdown(exampleData());
  assert.ok(md.startsWith(`# What's my blast radius\n\n${ALWAYS_SAID}\n\n${NO_GUARANTEE}\n\nFrom ${SITE}/?${TAGS}\n\n## Do these first\n\n`), md.slice(0, 500));
  assert.ok(
    md.includes(
      [
        "1. GitHub: Require a second sign-in step (can cut off access)",
        "2. Google Workspace: Use a separate administrator account",
        "3. GitHub: Protect the main branch (paid plan for private projects)",
        "4. AWS: Name the outside system (in some setups)",
        "",
        "## What an attacker could reach",
        "",
        REACH_INTRO,
        "",
        "### Google Workspace",
        "",
        `Sources: ${SITE}/products/google-workspace?${TAGS}`,
        "",
        "Your login: The owner",
        "",
        "#### If your login is compromised",
        "",
        "- Google Workspace: Made-up thing login-admin (goes away, whole account)",
        "- Google Workspace: Made-up thing login-account (stays)",
        "",
        "If Google Workspace is the sign-in for GitHub:",
        "",
        "Before: google-workspace reaches github. After the changes: After: google-workspace reaches less of github.",
        "",
        "- GitHub: Made-up thing login-code (goes away, whole account)",
        "  - Path: If Google Workspace is the sign-in for GitHub, with “Made-up thing login-account”.",
        "",
        "Through GitHub, if it is the sign-in for AWS (in some setups):",
        "",
        "Before: github reaches aws. After the changes: After: github reaches less of aws.",
        "",
        "- AWS: Made-up thing app-role (goes away, in some setups)",
        "  - Only if somebody made a role",
        "  - Path: If Google Workspace is the sign-in for GitHub, with “Made-up thing login-account”; then if GitHub is the sign-in for AWS, with “Made-up thing login-code”.",
        "",
        "### GitHub",
      ].join("\n"),
    ),
    md,
  );
  assert.ok(md.includes("- GitHub: Made-up thing staff-main-branch (gets smaller, may shrink less without a paid plan)\n  - What stays: Other branches stay"), md);
  assert.ok(md.includes(`#### If a coworker's login is compromised\n\n${STAFF_NOTE}\n\n`), md);
  assert.ok(md.includes("## Every setting\n\n### Google Workspace\n\n- [ ] Use a separate administrator account\n  - The vendor's recommendation: On\n"), md);
  assert.ok(md.includes("- [ ] Require a second sign-in step (can cut off access)\n  - Can cut off access: People without it lose access\n  - The vendor's recommendation: On\n"), md);
  assert.ok(md.includes("- [ ] Protect the main branch (paid plan for private projects)\n"), md);
  assert.ok(!/Slack|covered|unlinked|pair|out of reach|still reach|Changes that cut/i.test(md), md);
  assert.deepEqual(bannedWords(md), []);
  assert.deepEqual(promises(md), []);
});

test("the Markdown names what a setting works with, and every link that leads to the same things", () => {
  const raw = exampleData() as any;
  const github = raw.products.github;
  github.settings["main-branch-rules"].limits[0].with = ["require-2fa"];
  github.settings["main-branch-rules"].audience = "organizations";
  github.links.mailbox = link("google-workspace", "github", ["google-workspace/login-account"], ["github/login-code"], [], { type: "email-reset", before: "Reset.", after: "Still reset." });
  github.product.open_files = { repository: "https://github.com/a/b", license: "MIT", leaves_open: "Roles" };
  raw.list[1].origin = "open-files";
  const md = markdown(raw, ["google-workspace", "github"]);
  assert.ok(md.includes("- [ ] Protect the main branch (paid plan for private projects, organizations only)\n  - The vendor's recommendation: On\n  - Works together with: Require a second sign-in step (can cut off access)\n"), md);
  assert.ok(md.includes("If Google Workspace is the sign-in for GitHub or if GitHub uses a Google Workspace mailbox:\n\nBefore: google-workspace reaches github. After the changes: After: google-workspace reaches less of github.\n\nReset. After the changes: Still reset.\n\n- GitHub:"), md);
  assert.ok(md.includes(`products/github?${TAGS}\n\nYour login: The owner\n\nBuilt from files the vendor publishes under an open license, not from its documentation. Left open: Roles\n`), md);
});

test("the Markdown opens the line that protects the sign-in", () => {
  const raw = exampleData() as any;
  raw.products["google-workspace"].settings["second-admin"] = setting("Add a second administrator", [], { effect: "recovery", undo: undefined });
  const md = markdown(raw);
  assert.ok(md.includes("## Do these first\n\n1. Protect the sign-in for Google Workspace and GitHub (can cut off access)\n   - Google Workspace: Add a second administrator\n   - GitHub: Require a second sign-in step (can cut off access)\n2. Google Workspace:"), md);
});

test("the banned words", () => {
  assert.deepEqual(bannedWords("This is Safe, secure and complete."), ["safe", "secure", "complete"]);
  assert.deepEqual(bannedWords("An incomplete security list, unsafe"), []);
  assert.deepEqual(promises("We guarantee it. You are always 100% covered, and this ensures it."), ["guarantee", "always", "100%", "ensures"]);
  assert.deepEqual(promises("Without any guarantee. That isn't a guarantee."), []);
  assert.deepEqual(promises("This is a guarantee."), ["guarantee"]);
});

test("all 649 products stay within the size limits", () => {
  const files = makeBundle(syntheticData());
  const size = (text: string) => brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  const reach = size(files.reach);
  const texts = size(files.texts);
  console.log(`reach.json ${reach} bytes, texts.json ${texts} bytes after brotli`);
  assert.ok(reach <= 100_000, `reach.json is ${reach}`);
  assert.ok(texts <= 800_000, `texts.json is ${texts}`);
});

test("all 649 products are worked out in time", () => {
  const { model } = buildModel(syntheticData());
  assert.equal(model.products.length, 649);
  const all = model.products.map((_, i) => i);
  analyze(model, all.slice(0, 20));
  let took = Infinity;
  let result = analyze(model, all);
  let first = result.lists[0]!;
  // The best of three, so that another program on the machine doesn't fail the test.
  for (let i = 0; i < 3; i++) {
    const start = performance.now();
    result = analyze(model, all);
    first = result.lists.reduce((a, b) => (b.before > a.before ? b : a));
    result.details(first.product, first.way);
    took = Math.min(took, performance.now() - start);
  }
  console.log(`${result.lists.length} lists, ${result.ranking.length} changes, ${first.before} lines in the longest, ${took.toFixed(0)} ms`);
  // 2 seconds on a processor slowed down four times.
  assert.ok(took < 500, `${took} ms`);
});
