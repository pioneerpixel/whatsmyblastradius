/**
 * Reach results for the real data, worked out on paper from the data files before the
 * engine was run on them, and not by the engine's author. Each list: lines before, lines
 * still reached after every change, and how many of those are smaller. If one fails after
 * a data change, work it out again by hand. Never copy the engine's answer.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze } from "../lib/engine.ts";
import { loadData } from "../lib/load.ts";
import { buildModel } from "../lib/model.ts";

const data = loadData(new URL("../data/", import.meta.url));
const { model, ids } = buildModel(data);
const at = (id: string) => model.products.findIndex((p) => p.id === id);

function run(chosen: string[]) {
  const result = analyze(model, chosen.map(at));
  const counts = Object.fromEntries(result.lists.map((l) => [`${model.products[l.product]!.id} ${l.way}`, [l.before, l.after, l.smaller]]));
  return { result, counts, ranking: result.ranking.map((c) => [c.settings.map((s) => ids.settings[s]).join(" + "), c.whole, c.removed, c.smaller]) };
}

/** Checks the lists that are named. The others are left to the reader of the test. */
function has(counts: Record<string, number[]>, expected: Record<string, number[]>) {
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map((k) => [k, counts[k]])), expected);
}

const GITHUB_ALONE = { "github login": [3, 3, 0], "github key": [1, 1, 1], "github app": [5, 5, 5], "github staff": [2, 2, 2] };

test("1. GitHub alone: an owner's login keeps everything", () => {
  assert.deepEqual(run(["github"]).counts, GITHUB_ALONE);
});

test("2. GitHub and AWS: whoever changes a workflow reaches the role", () => {
  assert.deepEqual(run(["github", "aws"]).counts, {
    "github login": [5, 4, 1],
    "github key": [3, 2, 2],
    "github app": [7, 6, 6],
    "github staff": [4, 3, 3],
    "aws login": [3, 2, 2],
    "aws key": [2, 0, 0],
    "aws app": [1, 1, 1],
    "aws staff": [2, 2, 2],
  });
});

test("3. Google Workspace and GitHub: the second sign-in step makes the link smaller", () => {
  const { counts, ranking } = run(["google-workspace", "github"]);
  assert.deepEqual(counts, { "google-workspace login": [5, 4, 3], "google-workspace app": [2, 2, 2], "google-workspace staff": [4, 4, 3], ...GITHUB_ALONE });
  assert.deepEqual(ranking, [
    ["github/require-2fa", 2, 0, 5],
    ["google-workspace/separate-admin-account", 1, 1, 0],
    ["github/restrict-classic-tokens", 1, 0, 1],
    ["google-workspace/narrow-domain-wide", 1, 0, 1],
    ["github/selected-repositories", 0, 0, 3],
    ["github/environment-reviewers", 0, 0, 2],
    ["github/main-branch-rules", 0, 0, 2],
    ["github/approve-oauth-apps", 0, 0, 1],
    ["github/read-only-workflow-token", 0, 0, 1],
    ["google-workspace/limit-outside-sharing", 0, 0, 1],
    ["google-workspace/review-apps", 0, 0, 1],
  ]);
});

test("4. Google Workspace, GitHub and AWS: a chain, and a direct link", () => {
  has(run(["google-workspace", "github", "aws"]).counts, { "google-workspace login": [10, 8, 7], "google-workspace staff": [7, 6, 5], "github login": [5, 4, 1], "aws login": [3, 2, 2] });
});

test("5. Google Workspace and Google Cloud: links in both directions", () => {
  assert.deepEqual(run(["google-workspace", "google-cloud"]).counts, {
    "google-workspace login": [5, 3, 2],
    "google-workspace app": [2, 2, 2],
    "google-workspace staff": [3, 3, 2],
    "google-cloud login": [3, 2, 2],
    "google-cloud key": [3, 1, 1],
    "google-cloud app": [3, 3, 3],
    "google-cloud staff": [1, 1, 1],
  });
});

test("6. Entra ID and Azure: the everyday login keeps its own role in Azure", () => {
  assert.deepEqual(run(["entra", "azure"]).counts, {
    "entra login": [5, 2, 1],
    "entra app": [1, 1, 1],
    "entra staff": [8, 8, 4],
    "azure login": [2, 1, 1],
    "azure app": [2, 2, 2],
    "azure staff": [1, 1, 1],
  });
});

test("7. Entra ID, Azure and Google Cloud: a chain over two clouds", () => {
  has(run(["entra", "azure", "google-cloud"]).counts, {
    "entra login": [6, 3, 2],
    "entra staff": [9, 9, 5],
    "azure login": [3, 2, 2],
    "azure app": [3, 3, 3],
    "azure staff": [2, 2, 2],
    "google-cloud login": [2, 1, 1],
    "google-cloud app": [2, 2, 2],
  });
});

test("8. Cursor, GitHub and DigitalOcean: sign-in with GitHub stays open", () => {
  assert.deepEqual(run(["cursor", "github", "digitalocean"]).counts, {
    "cursor login": [5, 5, 2],
    "cursor app": [9, 9, 8],
    "github login": [8, 8, 1],
    "github key": [3, 3, 2],
    "github app": [6, 6, 5],
    "github staff": [4, 4, 3],
    "digitalocean login": [4, 4, 0],
    "digitalocean key": [3, 3, 2],
    "digitalocean staff": [2, 2, 1],
  });
});

test("9. Google Workspace, GitHub, DigitalOcean and Cursor: what no setting cuts", () => {
  has(run(["google-workspace", "github", "digitalocean", "cursor"]).counts, { "google-workspace login": [13, 12, 5], "google-workspace staff": [10, 10, 6], "cursor login": [5, 5, 2] });
});

test("10. All of batch 1", () => {
  const batch = ["google-workspace", "entra", "aws", "digitalocean", "google-cloud", "azure", "github", "cursor"];
  has(run(batch).counts, {
    "google-workspace login": [24, 20, 13],
    "google-workspace staff": [18, 15, 11],
    "entra login": [16, 10, 6],
    "entra staff": [19, 16, 9],
    "cursor app": [15, 12, 11],
    "github login": [14, 11, 4],
    "aws login": [4, 3, 3],
    "aws key": [3, 0, 0],
    "aws app": [2, 2, 2],
    "aws staff": [3, 3, 3],
    "azure login": [3, 2, 2],
    "azure staff": [2, 2, 2],
    "digitalocean login": [4, 4, 0],
    "google-cloud login": [3, 2, 2],
    "google-cloud key": [3, 1, 1],
    "google-cloud app": [3, 3, 3],
  });
});

// Batch 2.

test("11. Google Workspace and Slack: sign-in with Google leaves Slack's second step off", () => {
  assert.deepEqual(run(["google-workspace", "slack"]).counts, {
    "google-workspace login": [6, 5, 0],
    "google-workspace app": [2, 2, 2],
    "google-workspace staff": [4, 4, 1],
    "slack login": [4, 4, 0],
    "slack key": [1, 1, 0],
    "slack app": [1, 1, 1],
    "slack staff": [3, 3, 1],
  });
});

test("12. ChatGPT, Codex and GitHub: from the chat login to the code", () => {
  assert.deepEqual(run(["openai-api-and-chatgpt", "openai-codex", "github"]).counts, {
    "openai-api-and-chatgpt login": [7, 7, 3],
    "openai-api-and-chatgpt key": [2, 2, 1],
    "openai-api-and-chatgpt app": [1, 1, 1],
    "openai-api-and-chatgpt staff": [1, 1, 1],
    "openai-codex login": [4, 4, 3],
    "openai-codex key": [1, 1, 1],
    "openai-codex app": [6, 6, 5],
    "github login": [5, 5, 2],
    "github key": [3, 3, 3],
    "github app": [7, 7, 7],
    "github staff": [4, 4, 4],
  });
});

test("13. GitHub, Cloudflare and npm: a workflow reaches the deploy and the package", () => {
  assert.deepEqual(run(["github", "cloudflare", "npm"]).counts, {
    "github login": [8, 8, 4],
    "github key": [6, 6, 5],
    "github app": [9, 9, 8],
    "github staff": [7, 7, 6],
    "cloudflare login": [4, 4, 1],
    "cloudflare key": [4, 4, 3],
    "cloudflare app": [1, 1, 0],
    "cloudflare staff": [3, 3, 3],
    "npm login": [2, 2, 0],
    "npm key": [1, 1, 1],
    "npm app": [1, 1, 1],
    "npm staff": [1, 1, 1],
  });
});

test("14. Microsoft 365 and Entra ID: a coworker who is Global Administrator stays", () => {
  const { counts, result } = run(["microsoft-365", "entra"]);
  assert.deepEqual(counts, {
    "microsoft-365 login": [5, 2, 0],
    "microsoft-365 app": [2, 2, 2],
    "microsoft-365 staff": [6, 6, 3],
    "entra login": [5, 2, 0],
    "entra app": [1, 1, 1],
    "entra staff": [9, 9, 3],
  });
  const stays = result.details(at("entra"), "staff").lines.filter((l) => ["entra/login-directory", "entra/login-azure"].includes(ids.things[l.thing]!));
  assert.deepEqual(stays.map((l) => l.after), ["full", "full"]);
});

// Batch 3. Counted on paper from the data files: every thing counts before, a cut makes it "smaller".

test("B3-1. PostgreSQL alone: the superuser keeps the server, three limits make things smaller", () => {
  has(run(["postgresql"]).counts, {
    "postgresql login": [2, 2, 0],
    "postgresql key": [1, 1, 1],
    "postgresql app": [1, 1, 0],
    "postgresql staff": [1, 1, 1],
  });
});

test("B3-2. PyPI alone: nothing goes away, a token, a publisher and a maintainer get smaller", () => {
  has(run(["pypi"]).counts, {
    "pypi login": [2, 2, 0],
    "pypi key": [1, 1, 1],
    "pypi app": [1, 1, 1],
    "pypi staff": [1, 1, 1],
  });
});

test("B3-3. Claude Code alone: the saved sign-in stays, every part of the computer's access gets smaller", () => {
  has(run(["claude-code"]).counts, {
    "claude-code login": [1, 1, 0],
    "claude-code key": [1, 1, 0],
    "claude-code app": [5, 5, 5],
  });
});
