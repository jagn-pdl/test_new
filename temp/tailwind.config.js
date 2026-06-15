// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0f1117',
          raised: '#161b27',
          border: '#1e2535',
          hover: '#1a2032',
        },
        accent: {
          DEFAULT: '#6366f1',
          dim: '#4f46e5',
          glow: 'rgba(99,102,241,0.15)',
        },
        ink: {
          primary: '#e8eaf0',
          secondary: '#8b92a8',
          muted: '#525a72',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        'slide-in': 'slide-in 0.18s ease-out forwards',
        'fade-in': 'fade-in 0.15s ease-out forwards',
      },
    },
  },
  plugins: [],
};
