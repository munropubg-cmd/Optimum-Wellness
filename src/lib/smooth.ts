import Lenis from "lenis";

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis;

  let frame = 0;
  const raf = (time: number) => {
    lenis?.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  return () => {
    cancelAnimationFrame(frame);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(selector: string, { offset = 0, immediate = false } = {}) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset, immediate });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: immediate ? "auto" : "smooth" });
}

/** Re-measure the page; Lenis caches its scroll limit, which goes stale after a route change. */
export function refreshScroll() {
  lenis?.resize();
}

export function scrollToTop({ immediate = true } = {}) {
  if (lenis) lenis.scrollTo(0, { immediate, duration: 1.6 });
  else window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
}

/** Glide to a category's block in the collection. */
export function openCategory(index: number) {
  scrollToTarget(`#collection-${index}`);
}

/** Pause page scrolling while a full-screen overlay is open. */
export function lockScroll() {
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  lenis?.start();
  document.documentElement.style.overflow = "";
}
