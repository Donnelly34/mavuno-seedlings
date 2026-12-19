// Central reduced-motion policy. Components should consume this through
// useReducedMotion() rather than re-implementing matchMedia checks.

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const MOTION_DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
};

export const MOTION_EASE = [0.22, 1, 0.36, 1];

/** Non-hook read for utilities, scripts and event handlers. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Collapse a duration to zero when motion is reduced. */
export function durationFor(reduced, duration = MOTION_DURATION.normal) {
  return reduced ? 0 : duration;
}
