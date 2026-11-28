/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0B132B',
          800: '#1C2541',
          700: '#3A506B',
        },
        electric: {
          500: '#3A86FF',
          600: '#2563EB',
        },
        accent: {
          purple: '#8338EC',
          emerald: '#10B981',
          danger: '#EF4444',
        }
      }
    },
  },
  plugins: [],
}
