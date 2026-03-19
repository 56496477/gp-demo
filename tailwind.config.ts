import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#050816',
        foreground: '#f5f7ff',
        card: '#0b1220',
        border: '#1c2940',
        muted: '#8aa0bf',
        primary: '#32ff87',
        danger: '#ff5d73',
        gold: '#f9c74f',
        accent: '#11d3ff'
      },
      boxShadow: {
        panel: '0 0 0 1px rgba(28,41,64,.8), 0 12px 40px rgba(0,0,0,.35)',
        glow: '0 0 25px rgba(50,255,135,.12)'
      }
    },
  },
  plugins: [],
} satisfies Config;
