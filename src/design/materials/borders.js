// src/design/materials/borders.js
//
// General-purpose borders for surfaces on the FIXED page background
// (cards, panels, inputs). Distinct from materials/glass.js, which
// handles borders on themed/translucent surfaces — don't merge these,
// they solve different contrast problems.

// Default card edge — neutral, low-contrast, structural. Uses the
// foundation token, not a theme color: appropriate for ProductCard,
// form inputs, any panel on the standard page background.
import { lifted } from "../../design/materials/shadows";


export const hairline = 'border border-[var(--color-border)]';

// Elevated variant — a whisper of gold, for a card that should feel
// premium without shouting (e.g. a featured/limited-edition product).
// Target: ProductCard variant="featured".
export const goldHairline =
  'border border-[color-mix(in_srgb,var(--color-accent)_30%,var(--color-border))]';

// Focus ring — accessible, theme-reactive outline for keyboard focus
// states. Target: inputs, buttons — anywhere :focus-visible applies.
export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'focus-visible:outline-[var(--color-accent)]';