/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a5bbfc',
          400: '#8196f8',
          500: '#6272f1',
          600: '#4a52e4',
          700: '#3d42ca',
          800: '#3337a3',
          900: '#2f3381',
          950: '#1c1e4b',
        },
        gold: {
          50:  '#fdfae9',
          100: '#faf4c5',
          200: '#f5e78e',
          300: '#eed34d',
          400: '#e6be22',
          500: '#d4a017',
          600: '#b47b10',
          700: '#905910',
          800: '#784715',
          900: '#673c18',
          950: '#3c1f09',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Thai', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 16px rgba(17, 24, 39, 0.06), 0 2px 6px rgba(17, 24, 39, 0.04)',
        'card-hover': '0 12px 32px rgba(17, 24, 39, 0.12), 0 4px 12px rgba(17, 24, 39, 0.06)',
        'soft': '0 1px 2px rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.04)',
        'glow': '0 0 0 4px rgba(74, 82, 228, 0.12)',
        'glow-lg': '0 8px 24px rgba(74, 82, 228, 0.25)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #6272f1 0%, #4a52e4 50%, #3d42ca 100%)',
        'gradient-success': 'linear-gradient(135deg, #6ee7b7 0%, #10b981 100%)',
        'gradient-warning': 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)',
        'gradient-danger':  'linear-gradient(135deg, #fca5a5 0%, #ef4444 100%)',
        'gradient-info':    'linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)',
        'gradient-dark':    'linear-gradient(180deg, #1c1e2e 0%, #111827 100%)',
        'gradient-page':    'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 50%, #f8fafc 100%)',
      },
      keyframes: {
        'fade-in-up': {
          '0%':   { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.4s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  },
}
