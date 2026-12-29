/** For every page except the one with the picker. */
import { arrive, keepAnchorsOutOfTheAddress, tagLinks } from "./common.ts";

/** A stack after the # belongs to the picker, and must be there before anything else can read the address. */
const isStack = () => /^#\d+\./.test(location.hash);
const toPicker = () => location.replace(`/${location.hash}`);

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

/** A line that the address points at is opened. */
function openAnchor(): void {
  const target = document.getElementById(location.hash.slice(1));
  if (!(target instanceof HTMLDetailsElement)) return;
  target.open = true;
  target.scrollIntoView();
}

if (isStack()) toPicker();
else {
  addEventListener("hashchange", () => (isStack() ? toPicker() : openAnchor()));
  arrive();
  tagLinks(document.body.dataset.page!);
  analytics();
  openAnchor();
}
