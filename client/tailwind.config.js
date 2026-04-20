/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        line: {
          green: '#06C755',
          wall: '#8CABD8',
          bubble: '#DCF8C6',
        },
      },
    },
  },
  plugins: [],
};
