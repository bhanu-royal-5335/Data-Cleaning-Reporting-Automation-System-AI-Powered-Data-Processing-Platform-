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
        brand: {
          50: '#f0f6ff',
          100: '#e0edff',
          200: '#bae0ff',
          300: '#7cc2ff',
          400: '#369eff',
          500: '#0077ff',
          600: '#0059e6',
          700: '#0043b8',
          800: '#033794',
          900: '#0a3075',
          950: '#061d4a',
        },
      },
    },
  },
  plugins: [],
}
