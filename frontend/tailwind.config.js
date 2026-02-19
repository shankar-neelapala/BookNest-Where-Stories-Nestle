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
          50: '#fdf4e7',
          100: '#fbe5c4',
          200: '#f7cc8a',
          300: '#f3ae50',
          400: '#ef9226',
          500: '#e87c0f',
          600: '#c4600a',
          700: '#9d480c',
          800: '#7d3910',
          900: '#682f12',
        },
        nest: {
          dark: '#1a0a00',
          brown: '#3d1a00',
          cream: '#fef9f0',
        }
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
