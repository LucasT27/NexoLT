import type { Config } from 'tailwindcss';

// Utilities map to the CSS tokens in src/app/globals.css, which are the
// single source of truth. Preflight stays off: the base reset lives there.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: {
    preflight: false
  },
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: 'var(--accent)',
          ink: 'var(--accent-ink)',
          soft: 'var(--accent-soft)',
          fill: 'var(--accent-fill)',
          deep: 'var(--accent-deep)'
        },
        'on-accent': 'var(--on-accent)',
        'on-accent-deep': 'var(--on-accent-deep)',
        problem: {
          DEFAULT: 'var(--problem)',
          ink: 'var(--problem-ink)',
          soft: 'var(--problem-soft)'
        },
        solved: {
          DEFAULT: 'var(--solved)',
          ink: 'var(--solved-ink)',
          soft: 'var(--solved-soft)'
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)']
      },
      borderRadius: {
        DEFAULT: 'var(--radius)'
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)'
      }
    }
  },
  plugins: []
};

export default config;
