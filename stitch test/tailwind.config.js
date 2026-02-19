/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'paper-base': '#F3EEE3',
        'paper-surface': '#F8F3E8',
        'paper-dark': '#e8e4da',
        'paper-cream': '#F5F1E8',
        'ink-primary': '#1B2233',
        'ink-muted': '#5A657A',
        'ink-border': '#1B2233',
        'ink-black': '#1A1A1A',
        'accent-gold': '#D9B45A',
        'accent-stampRed': '#B0443D',
        'stamp-red': '#C53030',
        'pencil-gray': '#B8B0A0',
        'grid-line': '#d1d5db',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'grid-paper': "linear-gradient(to right, rgba(27, 34, 51, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(27, 34, 51, 0.05) 1px, transparent 1px)",
        'ruled-paper': "repeating-linear-gradient(transparent, transparent 31px, rgba(27, 34, 51, 0.08) 31px, rgba(27, 34, 51, 0.08) 32px)",
      },
      boxShadow: {
        'paper-lift': '2px 2px 0px rgba(27, 34, 51, 0.1), 0px 4px 8px rgba(27, 34, 51, 0.05)',
        'paper-deep': '2px 2px 0px rgba(27, 34, 51, 0.1), 0px 8px 16px rgba(27, 34, 51, 0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
