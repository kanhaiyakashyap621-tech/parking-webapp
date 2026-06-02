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
          50: '#f0f7ff',
          100: '#e0effe',
          500: '#0070f3',
          600: '#0061d5',
          900: '#0c2340',
        },
        dark: {
          bg: '#0B0F19',
          card: '#161F30',
          border: '#243249',
          input: '#1B263B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-hover': '0 8px 32px 0 rgba(0, 112, 243, 0.2)'
      }
    },
  },
  plugins: [],
}
