/** Turns a page into its text and looks for a quote in it, word for word. */

const BLOCK = "address|article|aside|blockquote|br|caption|dd|details|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|option|p|pre|section|summary|table|tbody|td|tfoot|th|thead|tr|ul";
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", mdash: "—", ndash: "–", hellip: "…", copy: "©", reg: "®", trade: "™" };

const decode = (text: string) =>
  text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, e: string) => {
    if (e[0] !== "#") return ENTITIES[e] ?? all;
    const code = e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

/** Inline tags are dropped without a space, so words split by markup stay whole. */
export const htmlText = (html: string): string =>
  decode(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(new RegExp(`</?(?:${BLOCK})\\b[^>]*>`, "gi"), "\n")
      .replace(/<\/?[a-z!][^>]*>/gi, ""),
  );

/** Markdown from a repository, without its formatting marks. */
const markdownText = (markdown: string) =>
  htmlText(markdown)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:[-*+]|\d+\.|>|#{1,6})\s+/gm, "")
    .replace(/\\([\\`*_{}[\]()#+.!|<>-])/g, "$1")
    .replace(/\*\*|__|[*`|]/g, "");

export const normalize = (text: string): string =>
  text
    .replace(/[­​-‍﻿]/g, "")
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/\s+/g, " ")
    .trim();

function find(text: string, quote: string): boolean {
  const word = /[\p{L}\p{N}]/u;
  for (let at = text.indexOf(quote); at >= 0; at = text.indexOf(quote, at + 1)) {
    const cutsStart = word.test(quote[0]!) && word.test(text[at - 1] ?? "");
    const cutsEnd = word.test(quote.at(-1)!) && word.test(text[at + quote.length] ?? "");
    if (!cutsStart && !cutsEnd) return true;
  }
  return false;
}

export function containsQuote(text: string, quote: string, markdown = false): boolean {
  const wanted = normalize(quote);
  if (find(normalize(text), wanted)) return true;
  return markdown && find(normalize(markdownText(text)), wanted);
}
