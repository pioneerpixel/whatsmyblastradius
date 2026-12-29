import assert from "node:assert/strict";
import { test } from "node:test";
import { outgoing, sourceLink, stripUtm, tagInternal } from "../lib/links.ts";
import { COMMIT, evidence } from "./helpers/example.ts";

const tags = "utm_source=whatsmyblastradius&utm_medium=referral&utm_campaign=product";

test("adds tags and keeps the query and fragment", () => {
  assert.equal(outgoing("https://x.example/a", "product"), `https://x.example/a?${tags}`);
  assert.equal(outgoing("https://x.example/a?hl=en%20x#part", "product"), `https://x.example/a?hl=en%20x&${tags}#part`);
  assert.equal(outgoing("https://x.example/a?utm_source=other&b=1", "product"), `https://x.example/a?b=1&${tags}`);
});

test("highlights a short quote, encoded", () => {
  assert.equal(outgoing("https://x.example/a", "product", "read-only, (all)"), `https://x.example/a?${tags}#:~:text=read%2Donly%2C%20%28all%29`);
  assert.equal(outgoing("https://x.example/a#sec", "product", "two words"), `https://x.example/a?${tags}#sec:~:text=two%20words`);
  assert.equal(outgoing("https://x.example/a#sec:~:text=old", "product", "new"), `https://x.example/a?${tags}#sec:~:text=new`);
});

test("a long quote, or one over several blocks, uses the first and last words", () => {
  const words = Array.from({ length: 25 }, (_, i) => `w${i + 1}`);
  const long = outgoing("https://x.example/a", "product", words.join(" "));
  assert.ok(long.endsWith(`#:~:text=${words.slice(0, 10).join("%20")},${words.slice(-10).join("%20")}`));
  assert.ok(outgoing("https://x.example/a", "product", words.slice(1).join(" ")).endsWith(`#:~:text=${words.slice(1).join("%20")}`));
  assert.ok(outgoing("https://x.example/a", "product", "First block\nSecond block").endsWith("#:~:text=First%20block,Second%20block"));
});

test("repository files open at the lines of the saved commit", () => {
  const e = evidence(["reach"], { from: "vendor-files", url: "https://github.com/o/r", repo: { file: "docs/a b.md", commit: COMMIT, lines: [3, 5] } });
  assert.equal(sourceLink(e, "product"), `https://github.com/o/r/blob/${COMMIT}/docs/a%20b.md?plain=1&${tags}#L3-L5`);
  const readable = evidence(["reach"], { url: "https://docs.example.com/page", repo: { repository: "o/r", file: "a.md", commit: COMMIT, lines: [3, 5] } });
  assert.equal(sourceLink(readable, "product"), sourceLink(evidence(["reach"]), "product"), "the readable page, highlighted");
  assert.equal(sourceLink(evidence(["reach"]), "product"), `https://docs.example.com/page?${tags}#:~:text=A%20made%2Dup%20sentence%20for%20tests.`);
});

test("our own links: tagged on click, stripped on arrival", () => {
  assert.equal(tagInternal("/products/github#links", "product"), `/products/github?${tags}#links`);
  assert.equal(stripUtm(`/check?${tags}#1.0001`), "/check#1.0001");
  assert.equal(stripUtm(`https://x.example/?a=1&${tags}`), "https://x.example/?a=1");
});

test("a link-only source has no text fragment", () => {
  const e = { ...evidence(["reach"]), quote: undefined };
  assert.ok(!sourceLink(e, "product").includes("#"));
});
