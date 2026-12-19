/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Theme Colors requested:
        // #EAF5FF · #CFE8FF · #F5A623 · #FFF1DD · #FFFFFF
        lightBlue: '#EAF5FF',
        softBlue: '#CFE8FF',
        orange: {
          DEFAULT: '#D60000',
          hover: '#B80000',
          active: '#990000',
          light: '#FEE2E2',
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#D60000',
          600: '#B80000',
          700: '#990000',
          800: '#7F1D1D',
          900: '#450A0A',
        },
        lightOrange: '#FEE2E2',
        white: '#FFFFFF',

        // Explicit brand tokens
        brandIce: '#EAF5FF',
        brandSky: '#CFE8FF',
        brandOrange: '#D60000',
        brandCream: '#FEE2E2',
        brandWhite: '#FFFFFF',

        // Core system mappings for seamless theme cohesion
        primary: {
          DEFAULT: '#000000',
          dark: '#000000',
          light: '#1A1A1A',
        },
        secondary: {
          DEFAULT: '#D60000',
          hover: '#B80000',
          active: '#990000',
          light: '#FEE2E2',
        },
        darkNavy: '#000000',
        lightBg: '#EAF5FF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(207, 232, 255, 0.55)',
        'premium': '0 10px 30px -4px rgba(207, 232, 255, 0.75)',
        'card': '0 2px 14px rgba(207, 232, 255, 0.45)',
        'orange-glow': '0 10px 25px -5px rgba(245, 166, 35, 0.38)',
        'warm': '0 8px 24px -4px rgba(245, 166, 35, 0.22)',
      },
      keyframes: {
        'hero-truck-zoom': {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.08) translate(-1%, -1%)' },
          '100%': { transform: 'scale(1)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'dash': {
          to: { 'stroke-dashoffset': '-24' },
        },
        'draw-check': {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '60%': { transform: 'scale(1.15)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        }
      },
      animation: {
        'hero-zoom': 'hero-truck-zoom 28s ease-in-out infinite',
        'fade-up': 'fade-in-up 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-left': 'fade-in-left 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-ring': 'pulse-ring 3.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'draw-check': 'draw-check 1.3s ease-out forwards',
        'scale-in': 'scale-in 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      }
    },
  },
  plugins: [],
}
