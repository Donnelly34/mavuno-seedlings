// src/design/themes/index.js

import botanicalOpulence from './botanicalOpulence';
import glasshouseRitual from './glasshouseRitual';
import heirloomEarth from './heirloomEarth';
import nocturneHerbarium from './nocturneHerbarium';
import quietCultivated from './quietCultivated';
import saltPan from './saltPan';

export const DEFAULT_THEME = 'quietCultivated';

export const THEMES = {
  quietCultivated,
  nocturneHerbarium,
  heirloomEarth,
  glasshouseRitual,
  botanicalOpulence,
  saltPan,
};

const REQUIRED_COLOR_KEYS = [
  'forest',
  'leaf',
  'gold',
  'clay',
  'soil',
  'surface',
  'surfaceAlt',
];

const REQUIRED_TYPOGRAPHY_KEYS = ['display', 'body', 'utility'];


function toKebabCase(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

}

function hexToRgb(value) {
  const match = /^#([0-9a-f]{6})$/i.exec(value);
  if (!match) throw new Error(`Theme token ${value} must be a 6 digit hex color.`);
  const hex = match[1];
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)].join(''); //KEEP hexToRgb() as space-separated channels.

}

function defaultRoles(colors, luminosity = 'light') {
  if (luminosity === 'dark') {
    return {
      text: '#E8E4D9',
      textMuted: colors.clay,
      textInverse: colors.forest,
      background: colors.surface,
      backgroundMuted: colors.surfaceAlt,
      accent: colors.gold,
      accentMuted: colors.clay,
      accentSecondary: colors.leaf,
      border: colors.leaf,
      borderStrong: colors.gold,
    };
  }

  return {
    text: colors.forest,
    textMuted: colors.soil,
    textInverse: colors.surface,
    background: colors.surface,
    backgroundMuted: colors.surfaceAlt,
    accent: colors.gold,
    accentMuted: colors.clay,
    accentSecondary: colors.leaf,
    border: colors.clay,
    borderStrong: colors.leaf,
  };
}

export function compileTheme(theme) {
  const roles = {
    ...defaultRoles(theme.colors, theme.luminosity),
    ...theme.roles,
  };

  const vars = {};

  const typography = theme.typography ?? {
    display: 'ui-serif, Georgia, serif',
    body: 'ui-sans-serif, system-ui, sans-serif',
    utility: 'ui-sans-serif, system-ui, sans-serif',
  };

  vars['--font-display'] = typography.display;
  vars['--font-body'] = typography.body;
  vars['--font-utility'] = typography.utility;

  Object.entries(theme.colors).forEach(([key, value]) => {
    const token = toKebabCase(key);
    vars[`--color-${token}`] = value;
    vars[`--color-${token}-rgb`] = hexToRgb(value);
  });

  vars['--color-text'] = roles.text;
  vars['--color-text-rgb'] = hexToRgb(roles.text);
  vars['--color-text-muted'] = roles.textMuted;
  vars['--color-text-muted-rgb'] = hexToRgb(roles.textMuted);
  vars['--color-text-inverse'] = roles.textInverse;
  vars['--color-text-inverse-rgb'] = hexToRgb(roles.textInverse);
  vars['--color-background'] = roles.background;
  vars['--color-background-rgb'] = hexToRgb(roles.background);
  vars['--color-background-muted'] = roles.backgroundMuted;
  vars['--color-background-muted-rgb'] = hexToRgb(roles.backgroundMuted);
  vars['--color-accent'] = roles.accent;
  vars['--color-accent-rgb'] = hexToRgb(roles.accent);
  vars['--color-accent-muted'] = roles.accentMuted;
  vars['--color-accent-muted-rgb'] = hexToRgb(roles.accentMuted);
  vars['--color-accent-secondary'] = roles.accentSecondary;
  vars['--color-accent-secondary-rgb'] = hexToRgb(roles.accentSecondary);
  vars['--color-border'] = roles.border;
  vars['--color-border-rgb'] = hexToRgb(roles.border);
  vars['--color-border-strong'] = roles.borderStrong;
  vars['--color-border-strong-rgb'] = hexToRgb(roles.borderStrong);

  return vars;
}

if (import.meta.env.DEV) {
  Object.values(THEMES).forEach((theme) => {
    const typographyKeys = Object.keys(theme.typography ?? {}).sort();
    const requiredTypographyKeys = [...REQUIRED_TYPOGRAPHY_KEYS].sort();
    const missingTypography = requiredTypographyKeys.filter((k) => !typographyKeys.includes(k));
    const extraTypography = typographyKeys.filter((k) => !requiredTypographyKeys.includes(k));

    const actualKeys = Object.keys(theme.colors).sort();
    const requiredKeys = [...REQUIRED_COLOR_KEYS].sort();
    const missing = requiredKeys.filter((k) => !actualKeys.includes(k));
    const extra = actualKeys.filter((k) => !requiredKeys.includes(k));

    if (missing.length > 0 || extra.length > 0 || missingTypography.length > 0 || extraTypography.length > 0) {
      throw new Error(
        `Theme "${theme.id}" violates the design contract.` +
          (missing.length ? ` Missing colors: ${missing.join(', ')}.` : '') +
          (extra.length ? ` Unexpected colors: ${extra.join(', ')}.` : '') +
          (missingTypography.length ? ` Missing typography: ${missingTypography.join(', ')}.` : '') +
          (extraTypography.length ? ` Unexpected typography: ${extraTypography.join(', ')}.` : '')
      );
    }
  });
}

export function generateThemeCSS() {
  return Object.values(THEMES)
    .map((theme) => {
      const vars = compileTheme(theme);
      const body = Object.entries(vars)
        .map(([key, value]) => `  ${key}: ${value};`)
        .join('\n');

      return `:root[data-theme="${theme.id}"] {\n${body}\n}`;
    })
    .join('\n\n');
}