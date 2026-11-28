/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#0D131F',
          dark: '#070A11',
          navy: '#0D131F',
          surface: '#121A2A',
          card: '#162034',
          border: 'rgba(255, 255, 255, 0.12)',
          text: '#F3F4F6',
          muted: '#9CA3AF',
        },
        gold: {
          DEFAULT: '#C5A880',
          light: '#D9C1A0',
          dark: '#AB8B61',
          hover: '#B5966E',
          surface: '#FBF8F3',
          border: 'rgba(197, 168, 128, 0.35)',
        },
        cream: {
          DEFAULT: '#F7F4EE',
          surface: '#FFFFFF',
          card: '#FFFFFF',
          border: '#E8E3D9',
          muted: '#6B7280',
          text: '#111827',
          dark: '#ECE7DC',
        },
        background: '#0D131F',
        foreground: '#F7F4EE',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '4px',
        sm: '2px',
        md: '4px',
        lg: '6px',
        xl: '8px',
      },
      letterSpacing: {
        widest: '0.2em',
        tightest: '-0.02em',
      }
    },
  },
  plugins: [],
}
