// src/design/materials/index.js
//
// Convenience re-export for exploration/Storybook/admin screens only.
// On Home, Shop, ProductDetail — any route on the critical path —
// import directly from the specific file (e.g.
// `from '../../design/materials/glow'`), not from this barrel.
// See the earlier bundle-bloat note: importing from this file pulls
// all six materials modules into whatever chunk imports it.

export * from './glow';
export * from './borders';
export * from './shadows';
export * from './gradients';
export * from './textures';
export { navbarGlass, navbarTransparent } from './glass';