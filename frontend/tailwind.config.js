/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        surface: 'var(--surface)',
        border: 'var(--border)',
        foreground: 'var(--foreground)',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: '#990011',
          hover: '#7F000E',
        },
        cherry: {
          DEFAULT: '#990011',
          hover: '#7F000E',
          50: '#FDF2F2',
          100: '#FDE6E7',
          500: '#990011',
          900: '#4A0008',
        },
        ivory: {
          DEFAULT: '#FCF6F5',
          surface: '#FFFFFF',
          border: '#EBDCDA',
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
