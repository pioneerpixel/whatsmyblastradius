/** npx tsx scripts/make-og.ts draws public/og.png (1200x630) with the installed Playwright. */
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { analyze } from "../lib/engine.ts";
import { loadData } from "../lib/load.ts";
import { buildModel } from "../lib/model.ts";

// The example of the home page, so that both show the same numbers.
const { model } = buildModel(loadData("data"));
const at = (id: string) => model.products.findIndex((p) => p.id === id);
const example = analyze(model, ["google-workspace", "github", "aws"].map(at)).lists.find((l) => l.product === at("google-workspace") && l.way === "login")!;

const font = (path: string) => `url(data:font/woff2;base64,${readFileSync(new URL(`../node_modules/@fontsource/${path}`, import.meta.url)).toString("base64")})`;
const squares = (state: string, n: number) => `<i class="${state}"></i>`.repeat(n);

const html = `<!doctype html><style>
@font-face { font-family: T; src: ${font("barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff2")}; }
@font-face { font-family: B; src: ${font("barlow/files/barlow-latin-400-normal.woff2")}; }
body { margin: 0; width: 1200px; height: 630px; background: #10394a; color: #fff; font: 34px B; padding: 70px 80px; box-sizing: border-box; }
h1 { font: 84px/1.05 T; margin: 0 0 56px; max-width: 900px; }
div { display: flex; align-items: center; gap: 14px; margin-top: 26px; }
span { width: 170px; }
i { width: 46px; height: 46px; box-sizing: border-box; border: 4px solid #ff9dac; background: #ff9dac; }
.less { border-color: #f2bf68; background: linear-gradient(135deg, #f2bf68 50%, transparent 50%); }
.gone { border: 4px dashed #8ed6ae; background: none; }
p { margin: 56px 0 0; font: 40px T; }
</style>
<h1>If one account is taken over, what goes with it?</h1>
<div><span>Before</span>${squares("", example.before)}</div>
<div><span>After</span>${squares("", example.after - example.smaller)}${squares("less", example.smaller)}${squares("gone", example.before - example.after)}</div>
<p>What's my blast radius</p>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
