// src/design/themes/index.js

import botanicalOpulence from './botanicalOpulence';
import glasshouseRitual from './glasshouseRitual';
import heirloomEarth from './heirloomEarth';
import nocturneHerbarium from './nocturneHerbarium';
import quietCultivated from './quietCultivated';

// FIXED: this was previously missing entirely, causing "does not
// provide an export named DEFAULT_THEME" in ThemeProvider.jsx.
export const DEFAULT_THEME = 'quietCultivated';

export const THEMES = {
  quietCultivated,
  nocturneHerbarium,
  heirloomEarth,
  glasshouseRitual,
  botanicalOpulence,
};

const REQUIRED_COLOR_KEYS = ['forest', 'leaf', 'gold', 'clay', 'soil', 'surface', 'surfaceAlt'];

// FIXED: baseline was previously taken from an arbitrary theme
// (whichever was first imported), which meant the "correct" shape
// silently depended on import order. Now it's an explicit, named
// contract — REQUIRED_COLOR_KEYS — so any theme, including the
// baseline itself, is checked against the same fixed standard.
//
// FIXED: error message now names the exact missing/extra keys
// instead of just "mismatched color keys" — this is what would have
// let you spot nocturneHerbarium's missing surface/surfaceAlt in one
// glance instead of manually diffing every theme file by hand.
if (import.meta.env.DEV) {
  Object.values(THEMES).forEach((theme) => {
    const actualKeys = Object.keys(theme.colors).sort();
    const requiredKeys = [...REQUIRED_COLOR_KEYS].sort();

    const missing = requiredKeys.filter((k) => !actualKeys.includes(k));
    const extra = actualKeys.filter((k) => !requiredKeys.includes(k));

    if (missing.length > 0 || extra.length > 0) {
      throw new Error(
        `Theme "${theme.id}" violates the color contract.` +
        (missing.length ? ` Missing: ${missing.join(', ')}.` : '') +
        (extra.length ? ` Unexpected: ${extra.join(', ')}.` : '')
      );
    }
  });
}

// Converts camelCase JS keys to kebab-case CSS custom property names.
// FIXED: this is the actual fix for the surfaceAlt / surface-alt
// mismatch. Previously `--color-${key}` produced `--color-surfaceAlt`
// (invalid-looking but technically legal CSS, just inconsistent with
// foundation.css's `--color-surface-alt`). Now every generated
// variable is guaranteed kebab-case, matching foundation.css's
// convention exactly.
function toKebabCase(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function generateThemeCSS() {
  return Object.values(THEMES)
    .map((theme) => {
      const vars = Object.entries(theme.colors)
        .map(([key, value]) => `  --color-${toKebabCase(key)}: ${value};`)
        .join('\n');
      return `:root[data-theme="${theme.id}"] {\n${vars}\n}`;
    })
    .join('\n\n');
}