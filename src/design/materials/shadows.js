// src/design/materials/shadows.js
//
// Elevation scale. `soft`/`elevated` map directly to the raw tokens in
// foundation.css — kept here so components import a semantic name
// (shadows.resting) instead of reaching for the raw var directly.

export const resting = 'shadow-[var(--shadow-soft)]';
export const elevated = 'shadow-[var(--shadow-elevated)]';

// Hover-lift — resting elevation grows on hover, tinted by the active
// theme's forest tone rather than generic black, so the shadow reads
// as "this brand's shadow" not a default browser drop-shadow.
// Target: ProductCard hover state.
export const lifted =
  'shadow-[0_20px_45px_color-mix(in_srgb,var(--color-forest)_18%,transparent)]';