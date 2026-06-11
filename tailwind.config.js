/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4EFE6',
        'paper-dim': '#EAE3D5',
        ink: '#15241D',
        'ink-soft': '#33473D',
        forest: '#0E3A2C',
        emerald: '#1B6B4C',
        'emerald-bright': '#2E9E6E',
        saffron: '#E0892E',
        'saffron-bright': '#F2A742',
        clay: '#B5482E',
        line: '#D8CFBE',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(21,36,29,0.04), 0 8px 24px -12px rgba(21,36,29,0.18)',
        lift: '0 2px 4px rgba(21,36,29,0.06), 0 20px 40px -16px rgba(21,36,29,0.28)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.5)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
}
