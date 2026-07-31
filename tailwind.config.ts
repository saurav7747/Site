import type { Config } from 'tailwindcss';

// Design tokens for APEX 450R.
// Palette is a deliberate racing-livery system, not a generic dark-mode theme:
// near-black stage + signal orange + spec-sheet paper + telemetry steel greys.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0A0A',
          2: '#131313',
          3: '#1C1C1C',
        },
        paper: '#F5F3EE',
        signal: {
          DEFAULT: '#FF6600',
          dim: '#CC4E00',
          glow: '#FF8A3D',
        },
        steel: {
          DEFAULT: '#8A8F98',
          dim: '#4A4E55',
          light: '#C7CBD1',
        },
      },
      fontFamily: {
        display: ['var(--font-oswald)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jbmono)', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.28em',
      },
      transitionTimingFunction: {
        'power4-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
