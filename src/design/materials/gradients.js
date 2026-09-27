// src/design/materials/gradients.js
//
// Two real jobs: (1) protect text legibility over product photography,
// (2) add premium depth to CTA surfaces without a flat fill.

// Hero/banner overlay — forest fading to transparent, bottom-to-top.
// Target: any hero image with text overlaid on it (Home page banner,
// category headers). Keeps white text readable over bright photos
// without darkening the whole image.
export const heroOverlay =
  'bg-gradient-to-t from-[color-mix(in_srgb,var(--color-forest)_85%,transparent)] ' +
  'via-[color-mix(in_srgb,var(--color-forest)_20%,transparent)] to-transparent';

// Gold sheen — subtle diagonal highlight for primary CTA buttons.
// Target: "Add to Cart", "Checkout" buttons — adds dimension to a flat
// clay/gold fill without looking like a cheap glossy-button effect.
export const goldSheen =
  'bg-gradient-to-br from-[color-mix(in_srgb,var(--color-gold)_18%,transparent)] ' +
  'to-transparent';