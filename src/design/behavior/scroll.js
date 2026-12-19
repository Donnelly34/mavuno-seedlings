// Scroll helpers shared by in-page navigation and horizontal carousels.

import { NAVBAR_SCROLL_THRESHOLD } from './motion.js';

/** Sticky header height plus breathing room. */
export const HEADER_OFFSET = NAVBAR_SCROLL_THRESHOLD + 16;

export function getScrollBehavior(prefersReduced = false) {
  return prefersReduced ? 'auto' : 'smooth';
}

/** Scrolls a section into view below the sticky header. */
export function scrollToSection(id, { prefersReduced = false } = {}) {
  if (typeof document === 'undefined') return false;

  const element = document.getElementById(id);
  if (!element) return false;

  const top =
    element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top, behavior: getScrollBehavior(prefersReduced) });
  return true;
}

/** Moves a horizontal track one viewport width in `direction` (-1 or 1). */
export function scrollElementBy(
  element,
  direction,
  { prefersReduced = false } = {}
) {
  if (!element) return;
  element.scrollBy({
    left: direction * element.clientWidth,
    behavior: getScrollBehavior(prefersReduced),
  });
}

export function scrollElementTo(
  element,
  left,
  { prefersReduced = false } = {}
) {
  if (!element) return;
  element.scrollTo({ left, behavior: getScrollBehavior(prefersReduced) });
}
