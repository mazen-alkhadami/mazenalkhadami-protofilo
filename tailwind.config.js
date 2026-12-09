/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101820',
        deep: '#1D3444',
        mint: '#42D6B0',
        lightgray: '#F1F4F6',
        coolgray: '#82939E',
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        'surface-strong': 'var(--bg-surface-strong)',
        ink: 'var(--text-ink)',
        muted: 'var(--text-muted)',
        brand: {
          DEFAULT: 'var(--brand-primary)',
          light: 'var(--brand-secondary)',
          mint: 'var(--accent-mint)',
        },
        hairline: 'var(--border-hairline)',
      },
      fontFamily: {
        'display-ar': [
          '"Thmanyah Serif Display"',
          '"ThmanyahDisplay"',
          '"Thmanyah Sans"',
          '"Cairo"',
          'serif',
        ],
        'sans-ar': [
          '"Thmanyah Sans"',
          '"ThmanyahSans"',
          '"Cairo"',
          'system-ui',
          'sans-serif',
        ],
        'sans-en': ['"Manrope"', 'system-ui', 'sans-serif'],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        glass: 'var(--shadow-glass)',
        'glass-hover': 'var(--shadow-glass-hover)',
        'emerald-glow': 'var(--shadow-glow)',
      },
    },
  },
  plugins: [],
};
