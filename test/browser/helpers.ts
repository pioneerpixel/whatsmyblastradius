import { expect, type Page } from "@playwright/test";
import { loadData } from "../../lib/load.ts";
import { coveredOnly } from "../../lib/model.ts";

export const data = loadData("data");
/** The list entries the site names. */
export const covered = coveredOnly(data).list;
export const code = (id: string) => data.list.find((p) => p.id === id)!.code;
export const stack = (...ids: string[]) => `/#1.${ids.map(code).sort().join("")}`;

/** Waits until both data files are in and the results are drawn. */
export async function ready(page: Page) {
  await expect(page.locator("#search")).toBeEnabled();
  await expect(page.locator("#loading")).toBeHidden({ timeout: 20_000 });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A tile by its product name, not the tile of a longer name ("GitHub", not "GitHub Copilot"). */
export const tile = (page: Page, name: string) => {
  // Other products whose name goes on with a word, not with an addition in brackets.
  const longer = covered.map((p) => p.name).filter((n) => n.startsWith(`${name} `) && !n.startsWith(`${name} (`));
  const notLonger = longer.map((n) => `(?!${escape(n.slice(name.length))})`).join("");
  return page.locator("#tiles").getByRole("checkbox", { name: new RegExp(`^${escape(name)}${notLonger}`) });
};

export async function pick(page: Page, name: string) {
  await page.locator("#search").fill(name);
  await tile(page, name).first().check();
}

/** Builds everything, as printing does. */
export const openEverything = (page: Page) => page.evaluate(() => void window.dispatchEvent(new Event("beforeprint")));
