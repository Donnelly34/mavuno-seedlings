// src/design/materials/glow.js
//
// Soft ambient light for interactive/premium elements. Targets: Add to
// Cart buttons, active nav states, featured product badges.

// Warm ambient glow behind clay CTAs — reads as "premium button" rather
// than flat color. Use on hover/focus, not resting state, or it competes
// with the product photography.
export const clayGlow =
  'shadow-[0_0_24px_color-mix(in_srgb,var(--color-accent-muted)_40%,transparent)]';

// Gold glow for active/selected states — active nav link, selected
// variant swatch, "in cart" confirmation pulse.
export const goldGlow =
  'shadow-[0_0_18px_color-mix(in_srgb,var(--color-accent)_35%,transparent)]';

// Subtler leaf glow — for wishlist-heart-filled state, success toasts.
export const leafGlow =
  'shadow-[0_0_16px_color-mix(in_srgb,var(--color-leaf)_30%,transparent)]';

  // Interactive variants: classes are statically detectable by Tailwind.
export const clayGlowHover =
'hover:shadow-[0_0_24px_color-mix(in_srgb,var(--color-accent-muted)_40%,transparent)]';

export const goldGlowHover =
'hover:shadow-[0_0_18px_color-mix(in_srgb,var(--color-accent)_35%,transparent)]';

export const leafGlowHover =
'hover:shadow-[0_0_16px_color-mix(in_srgb,var(--color-leaf)_30%,transparent)]';