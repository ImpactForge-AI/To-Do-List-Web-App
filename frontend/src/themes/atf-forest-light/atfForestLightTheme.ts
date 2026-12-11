import {defineTheme} from '@astryxdesign/core/theme';
import {matchaTheme} from '@astryxdesign/theme-matcha/built';

/**
 * ATF Forest, light mode. It keeps the same structure, type scale, radius and
 * component shapes as the dark theme and swaps only the palette. The deep
 * green accent replaces the lime so text and controls keep their contrast on
 * pale surfaces.
 */
export const atfForestLightTheme = defineTheme({
  name: 'atf-forest-light',
  extends: matchaTheme,

  typography: {
    scale: {base: 15, ratio: 1.2},
    body: {family: 'Inter', fallbacks: '-apple-system, system-ui, sans-serif'},
    heading: {
      family: 'Inter',
      fallbacks: '-apple-system, system-ui, sans-serif',
      weights: {1: 'bold', 2: 'semibold', 3: 'semibold'},
    },
    code: {
      family: 'Inter',
      fallbacks: 'ui-monospace, monospace',
    },
  },

  radius: {base: 4, multiplier: 2.5},
  motion: {fast: 150, medium: 320, slow: 800, ratio: 0.75},

  tokens: {
    '--color-background-body': '#F3F6F1',
    '--color-background-surface': '#FBFCFA',
    '--color-background-card': '#FFFFFF',
    '--color-background-popover': '#FFFFFF',
    '--color-background-muted': '#EDF2EB',
    '--color-background-inverted': '#111713',

    '--color-text-primary': '#16231A',
    '--color-text-secondary': '#5C6B60',
    '--color-text-disabled': '#8A978D',
    '--color-icon-primary': '#16231A',
    '--color-icon-secondary': '#5C6B60',
    '--color-icon-disabled': '#8A978D',

    '--color-accent': '#2F6B3C',
    '--color-accent-muted': '#2F6B3C1F',
    '--color-on-accent': '#FFFFFF',
    '--color-text-accent': '#2F6B3C',
    '--color-icon-accent': '#2F6B3C',

    '--color-success': '#2F6B3C',
    '--color-on-success': '#FFFFFF',
    '--color-success-muted': '#2F6B3C1F',
    '--color-text-success': '#2F6B3C',
    '--color-icon-success': '#2F6B3C',
    '--color-warning': '#9A6810',
    '--color-on-warning': '#FFFFFF',
    '--color-warning-muted': '#9A68101F',
    '--color-text-warning': '#7A520C',
    '--color-icon-warning': '#9A6810',
    '--color-error': '#B23B3B',
    '--color-on-error': '#FFFFFF',
    '--color-error-muted': '#B23B3B1F',
    '--color-text-error': '#9A2F2F',
    '--color-icon-error': '#B23B3B',
    '--color-border-error': '#B23B3B',

    '--color-border': '#16231A14',
    '--color-border-emphasized': '#C7D2C8',
    '--color-border-control': '#94A598',
    '--color-neutral': '#16231A0A',
    '--color-overlay': '#11171373',
    '--color-overlay-hover': '#16231A0A',
    '--color-overlay-pressed': '#16231A14',
    '--color-tint-hover': 'black',
    '--color-track': '#E2E9E1',
    '--color-skeleton': '#D8E1D7',
    '--color-shadow': '#16231A1A',
    '--shadow-low': '0 1px 2px #16231A12',
    '--shadow-med': '0 8px 24px #16231A1A',
    '--shadow-high': '0 18px 48px #16231A24',

    '--color-background-green': '#2F6B3C1A',
    '--color-border-green': '#2F6B3C',
    '--color-text-green': '#255832',
    '--color-icon-green': '#2F6B3C',
    '--color-background-yellow': '#9A68101A',
    '--color-border-yellow': '#9A6810',
    '--color-text-yellow': '#7A520C',
    '--color-icon-yellow': '#9A6810',
    '--color-background-blue': '#3F6E8C1A',
    '--color-border-blue': '#3F6E8C',
    '--color-text-blue': '#2F5B75',
    '--color-icon-blue': '#3F6E8C',
    '--color-background-purple': '#71549A1A',
    '--color-border-purple': '#71549A',
    '--color-text-purple': '#5C4282',
    '--color-icon-purple': '#71549A',

    '--text-heading-1-size': '32px',
    '--text-heading-1-leading': '1.15',
    '--text-heading-1-weight': '700',
    '--text-heading-2-size': '24px',
    '--text-heading-2-leading': '1.25',
    '--text-heading-2-weight': '600',
    '--text-heading-3-size': '20px',
    '--text-heading-3-leading': '1.3',
    '--text-heading-3-weight': '600',
    '--text-body-size': '15px',
    '--text-body-leading': '1.55',
    '--text-supporting-size': '13px',
    '--text-supporting-leading': '1.45',
    '--text-label-size': '13px',
    '--radius-inner': '8px',
    '--radius-element': '10px',
    '--radius-container': '14px',
    '--radius-page': '18px',
    '--focus-outline-color': '#2F6B3C',
    '--focus-outline-offset': '2px',
  },

  localTokens: {
    '--atf-elevated': '#F7FAF6',
    '--atf-elevated-hover': '#EDF4EC',
    '--atf-border-soft': '#16231A12',
    '--atf-border-strong': '#C2CEC3',
    '--atf-glass': '#FFFFFFE6',
    '--atf-glass-strong': '#FBFCFAF2',
    '--atf-shadow-panel': '0 16px 40px #16231A1F',
    '--atf-radius-tile': '16px',
    '--atf-sidebar-width': '256px',
    '--atf-topbar-height': '68px',
    '--atf-content-max': '1440px',
    '--atf-glow-lime': '#2F6B3C12',
    '--atf-glow-sky': '#3F6E8C10',
    '--atf-blur': '24px',
    '--atf-blur-heavy': '28px',
  },

  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-element)',
        fontWeight: 'var(--font-weight-semibold)',
        letterSpacing: '-0.01em',
      },
      'variant:primary': {
        color: 'var(--color-on-accent)',
        backgroundColor: 'var(--color-accent)',
        ':hover': {backgroundColor: '#255832'},
      },
      'variant:secondary': {
        backgroundColor: 'var(--atf-elevated)',
        borderColor: 'var(--atf-border-strong)',
        ':hover': {backgroundColor: 'var(--atf-elevated-hover)'},
      },
      'variant:ghost': {
        ':hover': {backgroundColor: 'var(--color-overlay-hover)'},
      },
    },
    card: {
      base: {
        borderRadius: 'var(--radius-container)',
        borderColor: 'var(--atf-border-soft)',
      },
    },
    'text-input': {
      base: {
        borderRadius: 'var(--radius-element)',
        backgroundColor: 'var(--color-background-surface)',
        borderColor: 'var(--atf-border-strong)',
      },
    },
    'checkbox-input': {
      base: {borderRadius: '6px', borderColor: 'var(--atf-border-strong)'},
    },
    'dropdown-menu': {
      base: {
        borderRadius: 'var(--radius-container)',
        backgroundColor: 'var(--atf-glass)',
        borderColor: 'var(--atf-border-strong)',
      },
    },
    dialog: {
      base: {
        borderRadius: 'var(--radius-page)',
        backgroundColor: 'var(--atf-glass-strong)',
        borderColor: 'var(--atf-border-strong)',
      },
    },
    'side-nav-item': {
      base: {borderRadius: 'var(--radius-element)'},
    },
    'progress-bar': {
      base: {borderRadius: 'var(--radius-full)'},
    },
  },
});

export const colorModes = ['light'] as const;
