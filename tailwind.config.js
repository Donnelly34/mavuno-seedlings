export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {

      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        utility: ['var(--font-utility)'],
        mono: ['var(--font-mono)'],
        sans: ['var(--font-body)'],
      },

      colors: {
        forest: 'var(--color-forest)',
        leaf: 'var(--color-leaf)',
        gold: 'var(--color-gold)',
        clay: 'var(--color-clay)',
        soil: 'var(--color-soil)',
        surface: 'var(--color-surface)',
        'surface-alt': 'var(--color-surface-alt)',
        // Legacy utility names used across components; mapped to real theme
        // roles so they cannot silently compile to nothing.
        ivory: 'var(--color-surface)',
        mist: 'var(--color-surface-alt)',

        ink: "var(--color-text)",
        muted: "var(--color-text-muted)",
        inverse: "var(--color-text-inverse)",
        page: "var(--color-background)",
        "page-muted": "var(--color-background-muted)",
        accent: "var(--color-accent)",
        "accent-muted": "var(--color-accent-muted)",
        hairline: "var(--color-border)",
      },
    },
  },
};