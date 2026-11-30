/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#090D0A',
          card: '#111A13',
          surface2: '#1A291E',
          input: '#1A291E',
          elevated: '#1A291E',
        },
        border: {
          DEFAULT: '#304537',
          light: '#405A47',
        },
        primary: {
          50:  '#EFF9F2',
          100: '#D8F1DF',
          200: '#B4E5C2',
          300: '#8BD5A6',
          400: '#50B675',
          500: '#25864D',
          600: '#1E7441',
          700: '#195E36',
          800: '#154A2B',
          900: '#10391F',
        },
        accent: {
          DEFAULT: '#25864D',
          light: '#8BD5A6',
          dark: '#25864D',
        },
        warn: '#FFA726',
        danger: '#EF5350',
        win: '#50B675',
        loss: '#EF5350',
        text: {
          DEFAULT: '#F2F7F2',
          secondary: '#A9BCAD',
          muted: '#829788',
        },
      },
      fontFamily: {
        display: ['System'],
      },
      borderRadius: {
        xl2: '28px',
        xl3: '36px',
      },
    },
  },
  plugins: [],
};
