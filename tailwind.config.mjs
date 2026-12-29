import typography from '@tailwindcss/typography';

/** Tokens como variables CSS en src/styles/global.css. */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    container: false,
    extend: {
      colors: {
        paper: v('paper'),
        ink: v('ink'),
        'ink-2': v('ink-2'),
        'ink-3': v('ink-3'),
        hair: v('hair'),
        brand: v('brand'),
        accent: v('accent'),
        signal: v('signal'),
        'signal-ink': v('signal-ink'),
        verify: v('verify'),
        alert: v('alert'),
      },
      fontFamily: {
        display: ['Saira', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.875rem', { lineHeight: '1.4' }],
        xs: ['0.875rem', { lineHeight: '1.45' }],
        sm: ['0.9375rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.6' }],
        lg: ['1.125rem', { lineHeight: '1.55' }],
        xl: ['1.25rem', { lineHeight: '1.2' }],
        '2xl': ['1.5rem', { lineHeight: '1.15' }],
        '3xl': ['2rem', { lineHeight: '1.08' }],
        '4xl': ['clamp(2.125rem, 1.65rem + 2.1vi, 2.75rem)', { lineHeight: '1.05' }],
        '5xl': ['4rem', { lineHeight: '1' }],
        '6xl': ['6rem', { lineHeight: '0.92' }],
        '7xl': ['9rem', { lineHeight: '0.86' }],
      },
      maxWidth: { prose: '34rem' },
    },
  },
  plugins: [typography],
};
