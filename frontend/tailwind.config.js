/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Bazario Design System
        'bz-black': '#0a0a0a',
        'bz-graphite': '#141414',
        'bz-surface': '#1a1a1a',
        'bz-border': '#2a2a2a',
        'bz-gold': '#C9A84C',
        'bz-gold-light': '#E8C97A',
        'bz-gold-dim': '#8B6B2A',
        'bz-green': '#39FF14',
        'bz-green-dim': '#1A7A06',
        'bz-red': '#C0392B',
        'bz-red-light': '#E74C3C',
        'bz-bronze': '#8C6E3F',
        'bz-text': '#E8E8E8',
        'bz-text-dim': '#888888',
        'bz-text-muted': '#444444',
      },
      fontFamily: {
        'display': ['SpaceMono_400Regular'],
        'mono': ['SpaceMono_400Regular'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
