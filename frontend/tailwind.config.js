/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ville: { DEFAULT: '#003189', 50: '#e8eef8', 100: '#c5d4ee', 200: '#8aaad9', 300: '#5080c4', 400: '#2a5ab0', 500: '#003189', 600: '#002b7a', 700: '#002368', 800: '#001b56', 900: '#001140' },
      },
    },
  },
  plugins: [],
};
