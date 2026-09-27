export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: 'var(--color-forest)',
        leaf: 'var(--color-leaf)',
        gold: 'var(--color-gold)',
        clay: 'var(--color-clay)',
        soil: 'var(--color-soil)',
        surface: 'var(--color-surface)',
        'surface-alt': 'var(--color-surface-alt)',
      },
    },
  },
};