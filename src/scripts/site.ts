/** For every page except /check. */
import { arrive, keepAnchorsOutOfTheAddress, tagLinks } from "./common.ts";

/** A stack after the # belongs to the checker, and must be there before anything else can read the address. */
const isStack = () => /^#\d+\./.test(location.hash);
const toChecker = () => location.replace(`/check${location.hash}`);

/** Cloudflare's page view count. Never on a visit with anything after the #. */
function analytics(): void {
  const token = document.querySelector<HTMLMetaElement>('meta[name="analytics-token"]')?.content;
  if (!token || location.hash) return;
  keepAnchorsOutOfTheAddress();
  const script = document.createElement("script");
  script.defer = true;
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.dataset.cfBeacon = JSON.stringify({ token, spa: false });
  document.head.append(script);
}

if (isStack()) toChecker();
else {
  addEventListener("hashchange", () => isStack() && toChecker());
  arrive();
  tagLinks(document.body.dataset.page!);
  analytics();
}

// The filter on the list of all products. The list is complete in the HTML without it.
const filter = document.querySelector<HTMLInputElement>("#filter");
if (filter) {
  filter.closest<HTMLElement>("[hidden]")!.hidden = false;
  const status = document.querySelector("#filter-status")!;
  filter.addEventListener("input", () => {
    const q = filter.value.trim().toLowerCase();
    let found = 0;
    for (const item of document.querySelectorAll<HTMLElement>("[data-find]")) {
      item.hidden = q !== "" && !item.dataset.find!.includes(q);
      if (!item.hidden) found++;
    }
    for (const part of document.querySelectorAll<HTMLElement>("[data-part]")) part.hidden = !part.querySelector("[data-find]:not([hidden])");
    status.textContent = q ? `${found} ${found === 1 ? "product" : "products"} found` : "";
  });
}
