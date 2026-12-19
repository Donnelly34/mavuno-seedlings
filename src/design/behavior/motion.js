import { MOTION_DURATION, MOTION_EASE, durationFor } from '../accessibility/motion.js';

// src/design/behavior/motion.js
//
// NEW FILE — Behavior layer of the Design Socket.
//
// Every framer-motion variant/transition object that was previously
// INLINE inside Navbar.jsx now lives here, named by what it DOES rather
// than where it's used. That's the point: "drawerSlideIn" is reusable by
// any future slide-out panel (filter drawer on Shop page, cart drawer,
// etc.) — it was never actually Navbar-specific, it was just written
// inside Navbar because that's where it was first needed.

// Used for the mobile nav drawer's enter/exit.
export const drawerSlideVariants = {
  hidden: { x: '100%' },
  visible: { x: 0 },
};

export const drawerSpringTransition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

// Used for the search input's height/opacity reveal.
export const collapseRevealVariants = {
  hidden: { height: 0, opacity: 0 },
  visible: { height: 'auto', opacity: 1 },
};

// Used for the active nav-link underline indicator (layoutId animation).
export const activeIndicatorTransition = {
  type: 'spring',
  stiffness: 380,
  damping: 30,
};

// Used for the cart-icon "bump" when an item is added.
export const cartBumpKeyframes = {
  scale: [1, 1.3, 0.9, 1.05, 1],
};

export const cartBumpTransition = {
  duration: 0.5,
  ease: 'easeOut',
};

// Used for the wishlist heart-icon pulse on toggle.
export const heartPulseKeyframes = {
  scale: [1, 1.4, 1],
};

export const heartPulseTransition = {
  duration: 0.4,
};

// Scroll threshold that decides when the navbar switches from
// transparent to solid. Pulled out as a NAMED constant instead of a
// magic number (`latest > 80`) so it can be tuned in one place and so
// its intent ("scrolled" threshold) is documented instead of implicit.
export const NAVBAR_SCROLL_THRESHOLD = 80;

/**
 * Shared motion tokens. Durations come from the accessibility motion policy
 * so behaviour and reduced-motion handling cannot drift apart.
 */
export const MOTION = {
  fast: MOTION_DURATION.fast,
  normal: MOTION_DURATION.normal,
  slow: MOTION_DURATION.slow,
  ease: MOTION_EASE,
};

export function motionTransition(reduced = false, duration = MOTION.normal) {
  return { duration: durationFor(reduced, duration), ease: MOTION.ease };
}