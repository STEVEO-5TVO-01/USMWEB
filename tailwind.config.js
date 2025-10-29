/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/react-app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gold': {
          300: '#fcd34d',
          400: '#d4a222',
          500: '#b8941e',
          600: '#9c7e1a',
        }
      },
      fontFamily: {
        'cinzel': ['Cinzel', 'serif'],
        'playfair-display': ['Playfair Display', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          'from': { textShadow: '0 0 20px #d4a222, 0 0 30px #d4a222, 0 0 40px #d4a222' },
          'to': { textShadow: '0 0 30px #d4a222, 0 0 40px #d4a222, 0 0 50px #d4a222' },
        },
      },
      boxShadow: {
        'gold': '0 0 30px rgba(212, 162, 34, 0.3)',
        'gold-lg': '0 0 50px rgba(212, 162, 34, 0.4)',
      }
    },
  },
  plugins: [],
};
