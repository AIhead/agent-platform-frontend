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
          50: '#e8f8ee',
          100: '#c5edcf',
          200: '#9de2af',
          300: '#70d78e',
          400: '#4acd73',
          500: '#07C160',  // WeChat green
          600: '#06ad56',
          700: '#05944a',
          800: '#047a3d',
          900: '#03612e',
        },
      },
    },
  },
  plugins: [],
}
