import type Lenis from "lenis";

/** Header height, so anchored sections don't hide beneath the fixed nav. */
export const SCROLL_OFFSET = -88;

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

/** Smoothly scrolls to `#id` (or to the top for "#top"). */
export function scrollToHash(hash: string, immediate = false) {
  const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return false;

  if (instance) {
    instance.scrollTo(target, { offset: target === 0 ? 0 : SCROLL_OFFSET, immediate });
  } else if (target === 0) {
    window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
  } else {
    target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  }
  return true;
}
