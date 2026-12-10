import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tangerine: '#FF4733',
        violet: '#7F3AED',
        lime: '#94CD01',
        ink: '#07070A',
        paper: '#F4F4F1',
        line: '#E3E3DE',
        graphite: '#121218',
      },
      fontFamily: {
        sans: ['Sen', 'system-ui', 'sans-serif'],
        display: ['"Chakra Petch"', 'Sen', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 18px 55px rgba(7, 7, 10, 0.08)',
        glow: '0 0 0 1px rgba(148, 205, 1, 0.35), 0 12px 40px rgba(148, 205, 1, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;
