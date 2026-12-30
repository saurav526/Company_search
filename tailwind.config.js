// Configures custom display/body/mono fonts and OKLCH brand colors for Tailwind CSS utilities.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: 'oklch(0.984 0.005 245 / <alpha-value>)',
        ink: 'oklch(0.185 0.025 255 / <alpha-value>)',
        'ink-muted': 'oklch(0.46 0.02 255 / <alpha-value>)',
        cobalt: 'oklch(0.52 0.19 258 / <alpha-value>)',
      },
    },
  },
  plugins: [],
};
