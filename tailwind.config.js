/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff', 100: '#dce8ff', 200: '#bcd2ff', 300: '#8db3ff', 400: '#5a8cff',
          500: '#2f6bff', 600: '#1f55e0', 700: '#1a44b8', 800: '#173a93', 900: '#0b1f3a',
        },
        ink: { DEFAULT: '#0b1f3a', soft: '#16294a' },
        accent: { DEFAULT: '#ffc93c', dark: '#e6a800' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        fill: 'fill 1.6s .5s cubic-bezier(.2,.8,.2,1) both',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
      },
      keyframes: {
        fill: { '0%': { width: '0%' }, '100%': { width: '62%' } },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
