/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#990011',
        surface: '#FCF6F5',
        border: '#FCF6F5',
        foreground: '#FCF6F5',
        cherry: {
          DEFAULT: '#990011',
          hover: '#80000E',
        },
        ivory: {
          DEFAULT: '#FCF6F5',
          box: '#FCF6F5',
        },
        box: {
          DEFAULT: '#FCF6F5',
          text: '#000000',
          muted: '#444444',
          border: '#E8DEDD',
        }
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '6px',
        md: '8px',
        lg: '8px',
        xl: '8px',
      },
      fontFamily: {
        sans: ['Geist', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'ease',
      }
    },
  },
  plugins: [],
}
