/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6F0',
        cream: '#F2E9DC',
        sand: '#E6D9C7',
        champagne: {
          light: '#E2CCA0',
          DEFAULT: '#C9A86A',
          dark: '#9B7B43'
        },
        brown: {
          soft: '#6F5846',
          warm: '#4D3B2D',
          espresso: '#2B211A',
          charcoal: '#1C1510'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Pinyon Script"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        editorial: '0 24px 64px -16px rgba(28, 21, 16, 0.14)',
        glow: '0 0 40px rgba(201, 168, 106, 0.25)'
      },
      letterSpacing: {
        editorial: '0.24em',
        widest: '0.32em'
      }
    }
  },
  plugins: []
}
