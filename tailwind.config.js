/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#12372D',
          'primary-hover': '#3E584B',
          accent: '#A77D5A',
          bg: '#FFFEFC',
          surface: '#FFFFFF',
          secondary: '#E7DED2',
          ink: '#282720',
          muted: '#706B62',
          border: '#E7E3DE',
          white: '#FFFFFF',
        },
      },
    },
  },
  plugins: [],
};
