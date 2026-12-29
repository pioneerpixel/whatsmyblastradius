/** Tags on our own links: added on click, removed on arrival. Never depends on what is picked. */
import { stripUtm, tagInternal } from "../../lib/links.ts";

export function arrive(): void {
  const clean = stripUtm(location.href);
  if (clean !== location.href) history.replaceState(history.state, "", clean);
}

export function tagLinks(campaign: string): void {
  const tag = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    const href = link?.getAttribute("href");
    if (href?.startsWith("/") && !href.startsWith("//")) link!.setAttribute("href", tagInternal(href, campaign));
  };
  document.addEventListener("click", tag, true);
  document.addEventListener("auxclick", tag, true);
}

/** Moves to a part of the page without putting anything in the address. */
export function goTo(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  target.scrollIntoView();
}

export function keepAnchorsOutOfTheAddress(): void {
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    event.preventDefault();
    goTo(link.getAttribute("href")!.slice(1));
  });
}
