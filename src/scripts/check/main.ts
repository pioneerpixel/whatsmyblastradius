/**
 * The checker. What is picked lives in memory and after the # in the address,
 * nowhere else. The same two files load for everybody.
 */
import { decodeReach, decodeTexts } from "../../../lib/bundle.ts";
import { analyze, type Analysis } from "../../../lib/engine.ts";
import { outgoing } from "../../../lib/links.ts";
import { resultsMarkdown } from "../../../lib/markdown.ts";
import type { Model, Texts } from "../../../lib/model.ts";
import { decodeShare, encodeShare } from "../../../lib/share.ts";
import { count, PRODUCTS_URL, statusText } from "../../lib/words.ts";
import { arrive, goTo, keepAnchorsOutOfTheAddress, tagLinks } from "../common.ts";
import { byId, h } from "./dom.ts";
import { render, type Rendered } from "./results.ts";
import { search } from "./search.ts";

arrive();
tagLinks("check");
keepAnchorsOutOfTheAddress();

const app = byId("app");
const searchBox = byId<HTMLInputElement>("search");
const coveredOnly = byId<HTMLInputElement>("covered-only");
const output = byId("output");
const loading = byId("loading");
app.hidden = false;

const chosen = new Set<number>();
const opened = new Map<string, boolean>();
let model: Model | undefined;
let texts: Texts | null = null;
let settingIds: string[] = [];
let rendered: Rendered | undefined;
/** The last thing worked out, and for which picks. */
let worked: { key: string; result: Analysis } | undefined;

/** The engine needs only the first file, so it can work while the second one loads. */
function workOut(): Analysis {
  const key = [...chosen].join();
  if (worked?.key !== key) worked = { key, result: analyze(model!, chosen) };
  return worked.result;
}

const PAGE = 30;
let shown = PAGE;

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
  drawCategories();
  readAddress();
  loading.textContent = "Loading the descriptions…";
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
  if (shared.unknownVersion !== null) problems.push("This link is broken, or was made in a newer form than this page knows. Check the picks.");
  if (shared.unknown.length) problems.push(`This link has ${count(shared.unknown.length, "code")} we don't know: ${shared.unknown.slice(0, 20).join(", ")}. The products we know are picked.`);
  if (shared.oddLength) problems.push("This link is cut off, or has a character too many. Check the picks.");
  const box = byId("link-problem");
  box.replaceChildren(...problems.map((p) => h("p", {}, p)));
  box.hidden = !problems.length;
  drawChosen();
}

function writeAddress() {
  const codes = [...chosen].map((i) => model!.products[i]!.code);
  history.replaceState(history.state, "", `${location.pathname}${location.search}${codes.length ? `#${encodeShare(codes)}` : ""}`);
}

addEventListener("hashchange", () => {
  if (!model) return;
  readAddress();
  syncBoxes();
  drawResults();
});

/* The picker */

function choice(i: number) {
  const p = model!.products[i]!;
  const box = h("input", { type: "checkbox", "data-p": String(i) });
  box.checked = chosen.has(i);
  box.addEventListener("change", () => toggle(i, box.checked));
  return h("li", {}, h("label", {}, box, h("span", {}, p.name, " ", h("span", { class: "status", "data-status": p.status }, statusText(p)))));
}

const visible = (i: number) => !coveredOnly.checked || model!.products[i]!.status === "covered";

function syncBoxes() {
  for (const box of app.querySelectorAll<HTMLInputElement>("input[data-p]")) box.checked = chosen.has(Number(box.dataset.p));
}

function toggle(i: number, on: boolean) {
  if (on) chosen.add(i);
  else chosen.delete(i);
  byId("link-problem").hidden = true;
  syncBoxes();
  writeAddress();
  drawChosen();
  scheduleResults();
}

let announce = 0;
function drawSearch() {
  const q = searchBox.value.trim();
  const found = search(model!.products, q).filter(visible);
  const holder = byId("search-results");
  holder.replaceChildren();
  if (found.length) holder.append(h("ul", { class: "choices", "aria-label": "Search results" }, found.slice(0, shown).map(choice)));
  if (found.length > shown) {
    const more = () => {
      const from = shown;
      shown += PAGE * 3;
      drawSearch();
      holder.querySelectorAll("input")[from]?.focus();
    };
    holder.append(h("button", { type: "button", class: "quiet", click: more }, `Show more (${found.length - shown} more)`));
  }
  if (q && !found.length) {
    const hidden = coveredOnly.checked && search(model!.products, q).length > 0;
    holder.append(
      hidden
        ? h("p", {}, "No covered product matches. Switch off “Show covered products only” to see the others.")
        : h("p", {}, "Nothing found. Try another spelling, or ", h("a", { href: outgoing(PRODUCTS_URL, "check"), rel: "noopener" }, "look through all products on GitHub"), "."),
    );
  }
  clearTimeout(announce);
  announce = window.setTimeout(() => {
    byId("found").textContent = q ? `${count(found.length, "product")} found` : "";
  }, 250);
}

function fillCategory(details: HTMLDetailsElement) {
  const category = Number(details.dataset.category);
  const items = model!.products.flatMap((p, i) => (p.category === category && visible(i) ? [choice(i)] : []));
  details.querySelector("ul")!.replaceChildren(...(items.length ? items : [h("li", {}, "No covered product here yet.")]));
}

function drawCategories() {
  for (const group of document.querySelectorAll<HTMLElement>("#browse .group")) {
    let total = 0;
    for (const details of group.querySelectorAll<HTMLDetailsElement>(".category")) {
      const n = model!.products.filter((p, i) => p.category === Number(details.dataset.category) && visible(i)).length;
      total += n;
      details.querySelector(".num")!.textContent = String(n);
      if (details.open) fillCategory(details);
      else details.querySelector("ul")!.replaceChildren();
    }
    group.querySelector("[data-group-count]")!.textContent = String(total);
  }
}

for (const details of document.querySelectorAll<HTMLDetailsElement>("#browse .category")) {
  details.addEventListener("toggle", () => {
    if (details.open && model && !details.querySelector("li")) fillCategory(details);
  });
}

searchBox.addEventListener("input", () => {
  shown = PAGE;
  drawSearch();
});
searchBox.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== "ArrowDown") return;
  event.preventDefault();
  byId("search-results").querySelector("input")?.focus();
});
coveredOnly.addEventListener("change", () => {
  if (!model) return;
  shown = PAGE;
  drawSearch();
  drawCategories();
});

/* The chosen products */

let chosenDrawing = 0;
const byName = new Intl.Collator("en");
function drawChosen() {
  const list = [...chosen].sort((a, b) => byName.compare(model!.products[a]!.name, model!.products[b]!.name));
  byId("chosen-count").textContent = String(list.length);
  byId("chosen-empty").hidden = list.length > 0;
  byId<HTMLButtonElement>("clear").disabled = !list.length;
  byId<HTMLButtonElement>("copy-link").disabled = !list.length;
  byId("chosen-status").textContent = "";
  const rows = (from: number, to: number) =>
    list.slice(from, to).map((i, at) => {
      const position = from + at;
      const p = model!.products[i]!;
      const remove = () => {
        toggle(i, false);
        const buttons = byId("chosen-list").querySelectorAll("button");
        (buttons[Math.min(position, buttons.length - 1)] ?? searchBox).focus();
      };
      return h(
        "li",
        {},
        h("span", {}, p.name, " ", p.status === "covered" ? null : h("span", { class: "status", "data-status": p.status }, statusText(p))),
        h("button", { type: "button", class: "remove", "aria-label": `Remove ${p.name}`, click: remove }, "Remove"),
      );
    });
  // A very long list comes in two steps, the second after the results.
  const drawing = ++chosenDrawing;
  byId("chosen-list").replaceChildren(...rows(0, 40));
  if (list.length > 40) {
    const rest = () => {
      if (drawing !== chosenDrawing) return;
      if (!texts || pending) return void setTimeout(rest, 100);
      byId("chosen-list").append(...rows(40, list.length));
    };
    setTimeout(rest, 100);
  }
}

byId("clear").addEventListener("click", () => {
  chosen.clear();
  byId("link-problem").hidden = true;
  syncBoxes();
  writeAddress();
  drawChosen();
  drawResults();
  byId("chosen-status").textContent = "All removed.";
  searchBox.focus();
});

async function copy(text: string, done: string, status: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = done;
  } catch {
    status.textContent = "Your browser didn't allow copying.";
  }
}

byId("copy-link").addEventListener("click", () => void copy(location.href, "Link copied. It holds your picks, so share it with care.", byId("chosen-status")));

const panel = document.querySelector<HTMLElement>(".chosen")!;
const panelToggle = byId("chosen-toggle");
const openPanel = (open: boolean) => {
  panel.classList.toggle("open", open);
  panelToggle.setAttribute("aria-expanded", String(open));
  panelToggle.textContent = open ? "Hide list" : "Show list";
};
panelToggle.addEventListener("click", () => openPanel(!panel.classList.contains("open")));
byId("to-results").addEventListener("click", () => {
  openPanel(false);
  flush();
  goTo("results-title");
});

/* The results */

let pending = 0;
function scheduleResults() {
  clearTimeout(pending);
  pending = window.setTimeout(drawResults, 60);
}
function flush() {
  if (pending) drawResults();
}

function drawResults() {
  clearTimeout(pending);
  pending = 0;
  if (!model || !texts) return;
  loading.hidden = true;
  if (!chosen.size) {
    rendered = undefined;
    output.replaceChildren(h("p", {}, "Pick at least one product above. Search for something you use every day, such as your email or your shop, or open a category."));
    return;
  }
  const result = workOut();
  rendered = render({ model, texts, settingIds }, result, opened);
  const status = h("span", { role: "status", class: "small" });
  const markdown = () => void copy(resultsMarkdown(model!, texts!, result), "Copied as Markdown.", status);
  const tools = h(
    "div",
    { class: "tools" },
    h("p", { class: "actions" }, h("button", { type: "button", class: "quiet", click: print }, "Print"), h("button", { type: "button", class: "quiet", click: markdown }, "Copy as Markdown"), status),
    h("p", { class: "small" }, "A printout can show the address of this page at the top or bottom, and the address holds your picks. Markdown is plain text with simple marks, for notes and tickets."),
  );
  output.replaceChildren(rendered.element);
  // The notice about products that aren't covered stays first.
  const notice = output.querySelector(":scope > .notice");
  if (notice) notice.after(tools);
  else output.prepend(tools);
}

/* Printing builds everything, and closes it again afterwards. */
let close: (() => void) | undefined;
function prepare() {
  flush();
  close ??= rendered?.openAll();
}
function print() {
  prepare();
  window.print();
}
addEventListener("beforeprint", prepare);
addEventListener("afterprint", () => {
  close?.();
  close = undefined;
});
