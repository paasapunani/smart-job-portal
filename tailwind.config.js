/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f5fa',
          100: '#dae6f4',
          200: '#b9cde9',
          300: '#8badda',
          400: '#5c8bc7',
          500: '#3a6db2',
          600: '#2c5590',
          700: '#254576',
          800: '#1e375c',
          900: '#142a4a',
          950: '#0c1b33',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(12,27,51,0.06), 0 8px 24px rgba(12,27,51,0.07)',
        'card-hover': '0 4px 12px rgba(12,27,51,0.10), 0 16px 40px rgba(12,27,51,0.12)',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.3s ease-out both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
