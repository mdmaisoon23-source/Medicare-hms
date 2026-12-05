import createBrandPreset from "../../packages/ui/tailwind-preset.cjs";

/** @type {import('tailwindcss').Config} */
export default {
  presets: [
    createBrandPreset({
      primary: "#0E9F9A",
      secondary: "#475569",
    }),
  ],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
    "../../packages/auth/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--brand-primary-500, 14 159 154) / <alpha-value>)',
          dark: 'rgb(var(--brand-primary-700, 11 127 123) / <alpha-value>)',
          soft: 'rgb(var(--brand-primary-50, 230 246 245) / <alpha-value>)',
        },
        navy: '#12263F',
        slate: '#475569',
        muted: '#64748B',
        border: '#E2E8F0',
        page: '#F4F7FB',
        success: { DEFAULT: '#22C55E', soft: '#E8F8EE', text: '#15803D' },
        warning: { DEFAULT: '#F59E0B', soft: '#FEF3C7', text: '#B45309' },
        danger: { DEFAULT: '#EF4444', soft: '#FDECEC', text: '#B91C1C' },
        info: { DEFAULT: '#3B82F6', soft: '#E5EFFE', text: '#1D4ED8' },
        accent: 'var(--accent)',
        'accent-dark': 'var(--accent-dark)',
        'accent-soft': 'var(--accent-soft)',
        hero: { from: 'var(--hero-from)', to: 'var(--hero-to)' },
      },
      borderRadius: {
        card: '16px',
        input: '10px',
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(16, 24, 40, 0.05)',
        card: '0 1px 3px 0 rgba(16, 24, 40, 0.06), 0 1px 2px -1px rgba(16, 24, 40, 0.06)',
      },
    },
  },
  plugins: [],
}
