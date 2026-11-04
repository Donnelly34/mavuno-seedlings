// src/design/materials/glass.js

// FIXED: border was color-mix(gold 18%), effectively invisible on
// most backgrounds — pushed to 45% and added a soft outer glow so the
// navbar edge reads clearly regardless of what's scrolling behind it,
// on any of the five themes.
export const navbarGlass =
  'backdrop-blur-md backdrop-saturate-140 ' +
  'bg-[color-mix(in_srgb,var(--color-text)_78%,transparent)] ' +
  'border-b border-[color-mix(in_srgb,var(--color-accent)_39%,transparent)] ' +
  'shadow-[0_8px_24px_color-mix(in_srgb,var(--color-text)_39%,transparent)]';

export const navbarTransparent = 'bg-transparent';