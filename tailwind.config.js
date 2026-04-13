/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef9ee',
          100: '#fdf0d3',
          200: '#f9dda5',
          300: '#f5c56d',
          400: '#f0a633',
          500: '#ec8e12',
          600: '#dd7209',
          700: '#b7550a',
          800: '#92430f',
          900: '#783910',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
