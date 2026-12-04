import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Light, warm paper: cream ground, espresso ink, Likya gold as the highlight.
export const likyaTheme = defineTheme({
  name: 'likya',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': 'oklch(97.6% 0.012 85)',
    '--color-background-surface': 'oklch(99.2% 0.005 85)',
    '--color-background-card': 'oklch(99.2% 0.005 85)',
    '--color-background-muted': 'oklch(94% 0.016 82)',
    '--color-text-primary': 'oklch(21% 0.02 55)',
    '--color-text-secondary': 'oklch(40% 0.025 55)',
    '--color-text-accent': 'oklch(45% 0.12 45)',
    '--color-accent': 'oklch(21% 0.02 55)',
    '--color-on-accent': 'oklch(97.6% 0.012 85)',
    '--color-border': 'oklch(21% 0.02 55 / 0.14)',
    '--color-border-control': 'oklch(21% 0.02 55 / 0.32)',
    '--color-border-emphasized': 'oklch(21% 0.02 55 / 0.6)',
    '--font-family-body': '"Geist", ui-sans-serif, system-ui, sans-serif',
    '--font-family-heading': '"Schibsted Grotesk", ui-sans-serif, system-ui, sans-serif',
    '--radius-element': '999px',
    '--size-element-md': '44px',
    '--size-element-lg': '50px',
  },
  components: {
    button: {
      'variant:primary': {
        backgroundColor: 'var(--color-accent)',
        color: 'var(--color-on-accent)',
      },
    },
  },
});
