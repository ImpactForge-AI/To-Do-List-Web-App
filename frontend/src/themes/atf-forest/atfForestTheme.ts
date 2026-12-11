import {defineTheme} from '@astryxdesign/core/theme';
import {matchaTheme} from '@astryxdesign/theme-matcha/built';

/**
 * ATF Forest — the product's dark-first visual foundation.
 *
 * Every product colour, radius, type ramp and control shape lives here so the
 * rest of the app only ever consumes semantic Astryx tokens. Extending Matcha
 * keeps its accessible component states and Lucide icon registry while we
 * replace the palette and typography with the ATF identity.
 */
export const atfForestTheme = defineTheme({
  name: 'atf-forest',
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
    // Core surfaces — the palette lives in one place.
    '--color-background-body': '#111713',
    '--color-background-surface': '#1B241E',
    '--color-background-card': '#1B241E',
    '--color-background-popover': '#26342B',
    '--color-background-muted': '#172019',
    '--color-background-inverted': '#F1F5EF',

    // Text and icons.
    '--color-text-primary': '#F1F5EF',
    '--color-text-secondary': '#A5B1A8',
    '--color-text-disabled': '#6D7A70',
    '--color-icon-primary': '#F1F5EF',
    '--color-icon-secondary': '#A5B1A8',
    '--color-icon-disabled': '#6D7A70',

    // Accent — used sparingly for primary actions and active states.
    '--color-accent': '#B6F09C',
    '--color-accent-muted': '#B6F09C22',
    '--color-on-accent': '#111713',
    '--color-text-accent': '#B6F09C',
    '--color-icon-accent': '#B6F09C',

    // Status colours.
    '--color-success': '#B6F09C',
    '--color-on-success': '#111713',
    '--color-success-muted': '#B6F09C22',
    '--color-text-success': '#B6F09C',
    '--color-icon-success': '#B6F09C',
    '--color-warning': '#F2C879',
    '--color-on-warning': '#111713',
    '--color-warning-muted': '#F2C87922',
    '--color-text-warning': '#F2C879',
    '--color-icon-warning': '#F2C879',
    '--color-error': '#F08080',
    '--color-on-error': '#111713',
    '--color-error-muted': '#F0808022',
    '--color-text-error': '#F08080',
    '--color-icon-error': '#F08080',
    '--color-border-error': '#F08080',

    // Fine borders, overlays and depth.
    '--color-border': '#F1F5EF14',
    '--color-border-emphasized': '#3C4C40',
    '--color-border-control': '#46584B',
    '--color-neutral': '#F1F5EF0A',
    '--color-overlay': '#080D0AB8',
    '--color-overlay-hover': '#F1F5EF0C',
    '--color-overlay-pressed': '#F1F5EF17',
    '--color-tint-hover': 'white',
    '--color-track': '#26342B',
    '--color-skeleton': '#2C3B31',
    '--color-shadow': '#05090566',
    '--shadow-low': '0 1px 2px #05090566',
    '--shadow-med': '0 8px 24px #05090580',
    '--shadow-high': '0 18px 48px #050905A6',

    // Categorical accents for list identity.
    '--color-background-green': '#B6F09C1F',
    '--color-border-green': '#6F9B5C',
    '--color-text-green': '#CBF4B7',
    '--color-icon-green': '#B6F09C',
    '--color-background-yellow': '#F2C8791F',
    '--color-border-yellow': '#9C7B3C',
    '--color-text-yellow': '#F7DCA4',
    '--color-icon-yellow': '#F2C879',
    '--color-background-blue': '#8FBBD81F',
    '--color-border-blue': '#587F99',
    '--color-text-blue': '#BAD7E9',
    '--color-icon-blue': '#8FBBD8',
    '--color-background-purple': '#C4AEE81F',
    '--color-border-purple': '#7E6B9A',
    '--color-text-purple': '#D8C9F1',
    '--color-icon-purple': '#C4AEE8',

    // Type ramp.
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

    // Shape and focus.
    '--radius-inner': '8px',
    '--radius-element': '10px',
    '--radius-container': '14px',
    '--radius-page': '18px',
    '--focus-outline-color': '#B6F09C',
    '--focus-outline-offset': '2px',
  },

  // App-specific roles consumed by the custom surfaces. They remain tokens so
  // the whole identity can be re-tuned from this single file.
  localTokens: {
    '--atf-elevated': '#26342B',
    '--atf-elevated-hover': '#2E3D33',
    '--atf-border-soft': '#F1F5EF0F',
    '--atf-border-strong': '#36483B',
    '--atf-glass': '#26342BCC',
    '--atf-glass-strong': '#1B241EEB',
    '--atf-shadow-panel': '0 16px 40px #05090580',
    '--atf-radius-tile': '16px',
    '--atf-sidebar-width': '256px',
    '--atf-topbar-height': '68px',
    '--atf-content-max': '1440px',
    '--atf-glow-lime': '#B6F09C14',
    '--atf-glow-sky': '#8FBBD812',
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
        ':hover': {backgroundColor: '#C7FAAF'},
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
        backgroundColor: 'var(--color-background-body)',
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

export const colorModes = ['dark'] as const;
