/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Engineering Library Palette */
        'paper-cream': '#F5F1E8',
        'paper-aged': '#EDE8DC',
        'ink-black': '#1A1A2E',
        'pencil-gray': '#3D3D3D',
        'blueprint-navy': '#1E3A5F',
        'blueprint-light': '#E8EEF4',
        'highlighter-yellow': '#F4D03F',
        'red-pen': '#C0392B',
        'stamp-red': '#C53030',
        'forest-green': '#22543D',
        'gold-stamp': '#D69E2E',
        'gold': '#D9B45A',

        /* Master Craftsman's Codex Palette */
        'codex': {
          'wood': {
            'dark': '#2d1f12',
            'mid': '#3d2817',
            'light': '#4a3728',
          },
          'blueprint': {
            'base': '#e8e4d9',
            'ink': '#1a2332',
            'grid': 'rgba(30, 58, 95, 0.06)',
          },
          'brass': {
            'base': '#c9a961',
            'highlight': '#e8d5a3',
            'shadow': '#8b7355',
          },
          'copper': '#b87333',
          'wax': '#8B0000',
        },

        /* shadcn compatibility */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        serif: ['Source Serif 4', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        condensed: ['IBM Plex Sans Condensed', 'sans-serif'],
      },
      borderRadius: {
        'card': '2px',
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        'index': '1px 1px 0 rgba(26, 26, 46, 0.1), 2px 2px 0 rgba(26, 26, 46, 0.05)',
        'index-hover': '2px 2px 0 rgba(26, 26, 46, 0.15), 3px 3px 0 rgba(26, 26, 46, 0.08)',
      },
      zIndex: {
        '60': '60',
        '70': '70',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "letter-drop": {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "60%": { transform: "translateY(8%)", opacity: "1" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "line-draw": {
          "0%": { width: "0%" },
          "100%": { width: "100%" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "logo-reveal": {
          "0%": { clipPath: "inset(0 100% 0 0)" },
          "100%": { clipPath: "inset(0 0 0 0)" },
        },
        /* Codex Animations */
        "codex-unfold": {
          "0%": { transform: "rotateX(-90deg)", opacity: "0" },
          "100%": { transform: "rotateX(0deg)", opacity: "1" },
        },
        "codex-fold": {
          "0%": { transform: "rotateX(0deg)", opacity: "1" },
          "100%": { transform: "rotateX(90deg)", opacity: "0" },
        },
        "seal-drop": {
          "0%": { transform: "translateY(-50px) scale(1.2)", opacity: "0" },
          "60%": { transform: "translateY(0) scale(0.95, 1.05)" },
          "100%": { transform: "translateY(0) scale(1)", opacity: "1" },
        },
        "panel-slide": {
          "0%": { transform: "translateX(-20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "brass-gleam": {
          "0%, 100%": { boxShadow: "0 0 0 rgba(201, 169, 97, 0)" },
          "50%": { boxShadow: "0 0 20px rgba(201, 169, 97, 0.4)" },
        },
        "float-up": {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(-100px) rotate(180deg)", opacity: "0" },
        },
        "heat-reveal": {
          "0%": { backgroundPosition: "100% 0" },
          "100%": { backgroundPosition: "0 0" },
        },
        "panel-unfold": {
          "0%": { transform: "rotateY(-90deg)", opacity: "0" },
          "100%": { transform: "rotateY(0deg)", opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "letter-drop": "letter-drop 0.5s ease-out forwards",
        "line-draw": "line-draw 0.8s ease-out forwards",
        "fade-in": "fade-in 0.6s ease-out forwards",
        "logo-reveal": "logo-reveal 0.8s ease-out forwards",
        /* Codex Animation Classes */
        "codex-unfold": "codex-unfold 600ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "codex-fold": "codex-fold 400ms ease-in forwards",
        "seal-drop": "seal-drop 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "panel-slide": "panel-slide 300ms ease-out forwards",
        "brass-gleam": "brass-gleam 2s ease-in-out infinite",
        "float-up": "float-up 3s ease-out forwards",
        "heat-reveal": "heat-reveal 300ms ease-out forwards",
        "panel-unfold": "panel-unfold 400ms ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
