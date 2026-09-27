// src/design/materials/textures.js
//
// A single, subtle grain texture — the kind of detail that separates
// "premium brand" from "template." Used SPARINGLY: full-page grain
// looks dated fast. Target: hero section backgrounds, section
// dividers — never small components like buttons or badges.
//
// Implemented as an inline SVG data-URI (fractal noise) rather than an
// image file — zero network request, themeable via CSS opacity, and
// tiny (under 1kb as a string).

export const grainOverlay =
  "before:content-[''] before:absolute before:inset-0 before:opacity-[0.04] " +
  "before:pointer-events-none before:mix-blend-overlay " +
  "before:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22200%22 height=%22200%22 filter=%22url(%23n)%22/></svg>')]";

// Usage note: parent element needs `relative` for the ::before overlay
// to position correctly. Apply grainOverlay as an additional className
// alongside existing classes, not as a replacement.