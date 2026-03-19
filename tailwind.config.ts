import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    './stores/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#05070c',
        panel: '#0c111d',
        border: '#1d2737',
        neon: '#3dff9c',
        danger: '#ff4d67',
        gold: '#f6c453',
        text: '#e5ecf5',
        muted: '#7f8b9d',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(61,255,156,.18), 0 0 30px rgba(61,255,156,.08)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(127,139,157,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(127,139,157,0.07) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};

export default config;
