// Colour contrast utilities used to audit design tokens before shipping
// a foreground/background pairing. Token maths is not a WCAG compliance claim:
// rendered components and assistive technology must also be verified.

export function hexToRgb(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!match) throw new Error(`Expected a 6-digit hex colour, received: ${hex}`);
  const value = match[1];
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

export function meetsAA(ratio, { large = false } = {}) {
  return ratio >= (large ? 3 : 4.5);
}

export function meetsNonText(ratio) {
  return ratio >= 3;
}

/**
 * Audits named colour pairs and returns only the failures with their ratios.
 * @param {Array<{name: string, foreground: string, background: string, large?: boolean, nonText?: boolean}>} pairs
 */
export function auditPairs(pairs) {
  return pairs
    .map((pair) => {
      const ratio = contrastRatio(pair.foreground, pair.background);
      const threshold = pair.nonText ? 3 : pair.large ? 3 : 4.5;
      return { ...pair, ratio, threshold, passes: ratio >= threshold };
    })
    .filter((result) => !result.passes);
}
