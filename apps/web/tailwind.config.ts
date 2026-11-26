import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        ivory: 'var(--text-primary)',
        muted: 'var(--text-secondary)',
        gold: {
          DEFAULT: 'var(--accent-gold)',
          hover: 'var(--accent-gold-hover)',
          ink: 'var(--accent-gold-ink)',
        },
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Manrope', 'sans-serif'],
        body: ['var(--font-body)', 'Inter', 'sans-serif'],
        editorial: ['var(--font-editorial)', 'Cormorant Garamond', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(217, 183, 110, 0.25), 0 12px 32px -12px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};

export default config;
