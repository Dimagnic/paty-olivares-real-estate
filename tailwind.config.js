/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f8',
          100: '#d5deec',
          200: '#a9bbd6',
          300: '#7590b8',
          400: '#456596',
          500: '#264777',
          600: '#18335c',
          700: '#112646',
          800: '#0c1c35',
          900: '#081427',
          950: '#050d1a',
        },
        gold: {
          50: '#fbf7ee',
          100: '#f5ecd5',
          200: '#ead7a9',
          300: '#dfc07c',
          400: '#d2aa5a',
          500: '#c4964a',
          600: '#a97a39',
          700: '#875e2f',
          800: '#6e4c2b',
          900: '#5b3f26',
        },
        ivory: {
          DEFAULT: '#fbf8f1',
          100: '#fdfbf6',
          200: '#f6f1e5',
          300: '#ece4d1',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
        script: ['"Pinyon Script"', 'cursive'],
      },
      boxShadow: {
        luxe: '0 20px 50px -20px rgba(8, 20, 39, 0.45)',
        card: '0 10px 30px -12px rgba(8, 20, 39, 0.25)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slowZoom: {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp .8s ease-out both',
        slowZoom: 'slowZoom 14s ease-out both',
      },
    },
  },
  plugins: [],
};
