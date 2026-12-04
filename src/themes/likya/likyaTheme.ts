import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Dark only: the Likya emblem is gold on black.
export const likyaTheme = defineTheme({
  name: 'likya',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': 'oklch(13% 0.01 70)',
    '--color-background-surface': 'oklch(17.5% 0.014 70)',
    '--color-background-card': 'oklch(17.5% 0.014 70)',
    '--color-background-muted': 'oklch(22% 0.016 70)',
    '--color-text-primary': 'oklch(94% 0.02 85)',
    '--color-text-secondary': 'oklch(78% 0.03 80)',
    '--color-text-accent': 'oklch(84% 0.12 80)',
    '--color-accent': 'oklch(80% 0.13 78)',
    '--color-on-accent': 'oklch(16% 0.02 70)',
    '--color-border': 'oklch(96% 0.01 80 / 0.14)',
    '--color-border-control': 'oklch(96% 0.01 80 / 0.28)',
    '--color-border-emphasized': 'oklch(96% 0.01 80 / 0.4)',
    '--font-family-body': '"Geist", ui-sans-serif, system-ui, sans-serif',
    '--font-family-heading': '"Geist", ui-sans-serif, system-ui, sans-serif',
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
