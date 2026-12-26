import { expect, type Page } from "@playwright/test";
import { loadData } from "../../lib/load.ts";

export const data = loadData("data");
export const code = (id: string) => data.list.find((p) => p.id === id)!.code;
export const stack = (...ids: string[]) => `/check#1.${ids.map(code).sort().join("")}`;

/** Waits until both data files are in and the results are drawn. */
export async function ready(page: Page) {
  await expect(page.locator("#search")).toBeEnabled();
  await expect(page.locator("#loading")).toBeHidden({ timeout: 20_000 });
}

export async function pick(page: Page, name: string) {
  await page.locator("#search").fill(name);
  await page.locator("#search-results").getByRole("checkbox", { name: new RegExp(`^${name}`) }).first().check();
}

/** Builds everything, as printing does. */
export const openEverything = (page: Page) => page.evaluate(() => void window.dispatchEvent(new Event("beforeprint")));
