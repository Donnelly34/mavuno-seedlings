// src/design/themes/nocturneHerbarium.js
//
// FIXED: was missing `surface` and `surfaceAlt`, which broke the
// 7-key contract every other theme satisfies and threw at runtime
// via the shape-check in themes/index.js. Values below are new,
// chosen to fit this theme's dark, moody direction — not copied from
// another theme, since a moody theme's surface should read differently
// than quietCultivated's.

export default {
  id: 'nocturneHerbarium',
  label: 'Nocturne Herbarium',
  luminosity: 'dark',
  colors: {
    forest: '#0D1F12',
    leaf: '#2E5A3D',
    gold: '#E8C468',
    clay: '#8C4A38',
    soil: '#1A140F',
    surface: '#14231A',      // ADDED — dark botanical surface tone
    surfaceAlt: '#1E2E22',   // ADDED — slightly lighter dark variant
  },

  typography: {
    display: '"Instrument Serif", serif',
    body: '"IBM Plex Sans", system-ui, sans-serif',
    utility: '"IBM Plex Mono", ui-monospace, monospace',
  },

};