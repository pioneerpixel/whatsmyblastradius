/**
 * The picker and its results. What is picked lives in memory and after the # in
 * the address, nowhere else. The same two files load for everybody.
 */
import { decodeReach, decodeTexts } from "../../../lib/bundle.ts";
import { analyze, type Analysis } from "../../../lib/engine.ts";
import { resultsMarkdown } from "../../../lib/markdown.ts";
import type { Model, Texts } from "../../../lib/model.ts";
import { decodeShare, encodeShare } from "../../../lib/share.ts";
import { shortName } from "../../../lib/words.ts";
import { wordsIn } from "../../lib/glossary.ts";
import { count } from "../../lib/words.ts";
import { arrive, goTo, keepAnchorsOutOfTheAddress, tagLinks } from "../common.ts";
import { byId, h } from "./dom.ts";
import { render, type Rendered } from "./results.ts";
import { search, type Hit } from "./search.ts";

/** With more products than this, the tiles stand in groups and the picked ones are listed above. */
const GROUPS_ABOVE = 24;
/** How many hits of a search come at once. */
const PAGE = 30;
const EXAMPLE = ["google-workspace", "github", "aws"];

arrive();
tagLinks("home");
keepAnchorsOutOfTheAddress();

const app = byId("app");
const results = byId("results");
const searchBox = byId<HTMLInputElement>("search");
const found = byId("found");
const tiles = byId("tiles");
const picked = byId("picked");
const title = byId("results-title");
const output = byId("output");
const loading = byId("loading");
const tools = byId("tools");
const toolStatus = byId("tool-status");
const words = byId<HTMLDetailsElement>("words");
const bar = byId("bar");
app.hidden = false;
results.hidden = false;

const chosen = new Set<number>();
const opened = new Map<string, boolean>();
let model: Model | undefined;
let texts: Texts | null = null;
let settingIds: string[] = [];
let rendered: Rendered | undefined;
/** The last thing worked out, and for which picks. */
let worked: { key: string; result: Analysis } | undefined;
let resultsInView = false;
let shown = PAGE;
let groups: HTMLElement[] | undefined;

/** The engine needs only the first file, so it can work while the second one loads. */
function workOut(): Analysis {
  const key = [...chosen].join();
  if (worked?.key !== key) worked = { key, result: analyze(model!, chosen) };
  return worked.result;
}

const fetchText = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));
  return response.text();
};

// Both files are asked for at once, for everybody. The picker needs only the first.
const reachFile = fetchText(app.dataset.reach!);
const textsFile = fetchText(app.dataset.texts!);
textsFile.catch(() => {});

start().catch(() => {
  loading.textContent = "The data didn't load. Reload the page to try again.";
});

async function start() {
  model = decodeReach(await reachFile);
  searchBox.disabled = false;
  readAddress();
  drawTiles();
  // After a paint, so that the picks show first.
  if (chosen.size) requestAnimationFrame(() => setTimeout(() => texts || workOut()));
  const decoded = decodeTexts(await textsFile);
  texts = decoded;
  settingIds = decoded.settingIds!;
  drawResults();
}

/* The address */

function readAddress() {
  const at = new Map(model!.products.map((p, i) => [p.code, i]));
  const shared = decodeShare(location.hash, at.keys());
  chosen.clear();
  for (const code of shared.codes) chosen.add(at.get(code)!);
  const problems: string[] = [];
  const unknown = shared.unknown.length;
  if (shared.unknownVersion !== null) problems.push("This link was made in a form this page doesn't know.");
  if (unknown) problems.push(`${count(unknown, "product")} in this link ${unknown === 1 ? "isn't" : "aren't"} on this site.`);
  if (shared.oddLength) problems.push("This link is cut off. Check the picks.");
  const box = byId("link-problem");
  box.replaceChildren(...problems.map((p) => h("p", {}, p)));
  box.hidden = !problems.length;
  drawPicked();
}

function writeAddress() {
  const codes = [...chosen].map((i) => model!.products[i]!.code);
  // The whole address: "//" alone would name another host.
  history.replaceState(history.state, "", `${location.href.split("#")[0]}${codes.length ? `#${encodeShare(codes)}` : ""}`);
}

addEventListener("hashchange", () => {
  if (!model) return;
  readAddress();
  syncBoxes();
  drawResults(true);
});

/* The picker */

function tile({ product, other }: Hit) {
  const p = model!.products[product]!;
  const box = h("input", { type: "checkbox", "data-p": String(product) });
  box.addEventListener("change", () => toggle(product, box.checked));
  const note = (text: string | null) => (text ? [" ", h("span", { class: "tile-note" }, text)] : null);
  // "(with Actions, …)" and "Amazon Web Services" go on the small line, so that the tiles stay low.
  const short = shortName(p.name);
  const rest = p.name.startsWith(short) ? p.name.slice(short.length).replace(/^ \(|\)$/g, "") : p.name.replace(/ \(.*/, "");
  return h("li", {}, h("label", { class: "tile" }, box, h("span", {}, h("span", { class: "tile-name" }, short), note(rest), note(other), note(p.whoFor))));
}

function syncBoxes() {
  for (const box of tiles.querySelectorAll("input")) box.checked = chosen.has(Number(box.dataset.p));
}

function toggle(i: number, on: boolean) {
  if (on) chosen.add(i);
  else chosen.delete(i);
  changed();
}

/** After every change by the visitor. */
function changed() {
  byId("link-problem").hidden = true;
  syncBoxes();
  writeAddress();
  drawPicked();
  scheduleResults();
}

/** The seven groups, closed. Their tiles are built when a group is opened. */
function makeGroups() {
  const names = [...new Set(model!.categories.map((c) => c.group))];
  return names.map((group) => {
    const details = h("details", { class: "row part" }, h("summary", {}, h("h2", {}, group)));
    details.addEventListener("toggle", () => {
      if (!details.open || details.querySelector("h3")) return;
      model!.categories.forEach((c, at) => {
        if (c.group !== group) return;
        const own = model!.products.flatMap((p, i) => (p.category === at ? [tile({ product: i, other: null })] : []));
        if (own.length) details.append(h("h3", {}, c.name), h("ul", { class: "tiles" }, own));
      });
      syncBoxes();
    });
    return details;
  });
}

let announce = 0;
function drawTiles() {
  const q = searchBox.value.trim();
  const many = model!.products.length > GROUPS_ABOVE;
  const hits = q ? search(model!.products, q) : model!.products.map((_, product) => ({ product, other: null }));
  if (many && !q) tiles.replaceChildren(...(groups ??= makeGroups()));
  else {
    tiles.replaceChildren(h("ul", { class: "tiles" }, hits.slice(0, many ? shown : hits.length).map(tile)));
    if (many && hits.length > shown) {
      const more = () => {
        const from = shown;
        shown += PAGE * 3;
        drawTiles();
        tiles.querySelectorAll("input")[from]?.focus();
      };
      tiles.append(h("button", { type: "button", class: "quiet", click: more }, `Show more (${hits.length - shown} more)`));
    }
  }
  syncBoxes();
  // A count for screen readers, and a line for everybody if there is nothing to see.
  clearTimeout(announce);
  const none = q !== "" && !hits.length;
  const say = () => {
    found.classList.toggle("sr-only", !none);
    found.textContent = none ? "No product here matches that." : q ? `${count(hits.length, "product")} found` : "";
  };
  if (none) say();
  else announce = window.setTimeout(say, 250);
}

searchBox.addEventListener("input", () => {
  shown = PAGE;
  drawTiles();
});
searchBox.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== "ArrowDown") return;
  event.preventDefault();
  tiles.querySelector<HTMLElement>("input, summary")?.focus();
});

/* The picked products */

let pickedDrawing = 0;
const byName = new Intl.Collator("en");
/** The bar on a phone, and with many products the list above the tiles. */
function drawPicked() {
  byId("bar-count").textContent = `${chosen.size} picked`;
  showBar();
  if (model!.products.length <= GROUPS_ABOVE) return;
  const list = [...chosen].sort((a, b) => byName.compare(model!.products[a]!.name, model!.products[b]!.name));
  picked.hidden = !list.length;
  const rows = (from: number, to: number) =>
    list.slice(from, to).map((i, at) => {
      const remove = () => {
        toggle(i, false);
        const buttons = picked.querySelectorAll("button");
        (buttons[Math.min(from + at, buttons.length - 1)] ?? searchBox).focus();
      };
      return h("li", {}, h("button", { type: "button", class: "quiet", click: remove }, `Remove ${model!.products[i]!.name}`));
    });
  // A very long list comes in two steps, the second after the results.
  const drawing = ++pickedDrawing;
  picked.replaceChildren(...rows(0, 40));
  if (list.length > 40) {
    const rest = () => {
      if (drawing !== pickedDrawing) return;
      if (!texts || pending) return void setTimeout(rest, 100);
      picked.append(...rows(40, list.length));
    };
    setTimeout(rest, 100);
  }
}

function showBar() {
  bar.hidden = !chosen.size || resultsInView;
}
// "In view" once the results fill a good part of the window.
new IntersectionObserver(
  ([entry]) => {
    resultsInView = entry!.isIntersecting;
    showBar();
  },
  { rootMargin: "0px 0px -35% 0px" },
).observe(results);
bar.querySelector("button")!.addEventListener("click", () => {
  flush();
  goTo("results-title");
});

/* The results */

let pending = 0;
function scheduleResults() {
  clearTimeout(pending);
  pending = window.setTimeout(() => drawResults(true), 60);
}
function flush() {
  if (pending) drawResults(true);
}

/** `say`: tell screen readers, after a change. */
function drawResults(say = false) {
  clearTimeout(pending);
  pending = 0;
  if (!model || !texts) return;
  loading.hidden = true;
  toolStatus.textContent = "";
  const any = chosen.size > 0;
  title.textContent = any ? "Do these first" : "Results";
  title.classList.toggle("sr-only", !any);
  tools.hidden = words.hidden = !any;
  if (any) {
    rendered = render({ model, texts, settingIds }, workOut(), opened);
    output.replaceChildren(rendered.element);
    if (words.open) drawWords();
  } else {
    rendered = undefined;
    const example = () => {
      model!.products.forEach((p, i) => EXAMPLE.includes(p.id) && chosen.add(i));
      changed();
      flush();
      goTo("results-title");
    };
    output.replaceChildren(h("p", {}, "Tap a product to start."), h("p", {}, h("button", { type: "button", class: "quiet", click: example }, "Show me an example")));
  }
  if (say) byId("said").textContent = `${chosen.size} picked. The results are updated.`;
}

/** The technical words that the results of these products use. */
function drawWords() {
  const { things, settings, links } = model!;
  const written = texts!;
  const text = [
    "compromised",
    ...things.flatMap((t, i) => (chosen.has(t.product) ? [written.things[i]!.text, written.things[i]!.whenNote ?? ""] : [])),
    ...settings.flatMap((s, i) => (chosen.has(s.product) ? [written.settings[i]!.name, written.settings[i]!.recommended, written.settings[i]!.couldBreak, written.settings[i]!.existing] : [])),
    ...links.flatMap((l, i) => (chosen.has(l.to) && l.from.some((p) => chosen.has(p)) ? [written.links[i]!.before, written.links[i]!.after] : [])),
  ].join(" ");
  words.querySelector("dl")!.replaceChildren(...wordsIn(text).map(([term, meaning]) => h("div", {}, h("dt", {}, term), h("dd", {}, meaning))));
}
// Filled when opened: with many products this takes a moment.
words.addEventListener("toggle", () => words.open && texts && drawWords());

/* The buttons under the results */

byId("clear").addEventListener("click", () => {
  chosen.clear();
  changed();
  flush();
  searchBox.focus();
});

async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toolStatus.textContent = done;
  } catch {
    toolStatus.textContent = "Your browser didn't allow copying.";
  }
}

byId("copy-markdown").addEventListener("click", () => {
  flush();
  void copy(resultsMarkdown(model!, texts!, workOut(), location.origin), "Copied as text.");
});
byId("copy-link").addEventListener("click", () => void copy(location.href, "Link copied. It holds your picks, so share it with care."));

/* Printing builds everything, and closes it again afterwards. */
let close: (() => void) | undefined;
function prepare() {
  flush();
  if (!rendered || close) return;
  const closeResults = rendered.openAll();
  const wordsWere = words.open;
  drawWords();
  words.open = true;
  close = () => {
    closeResults();
    words.open = wordsWere;
  };
}
byId("print").addEventListener("click", () => {
  prepare();
  window.print();
});
addEventListener("beforeprint", prepare);
addEventListener("afterprint", () => {
  close?.();
  close = undefined;
});
