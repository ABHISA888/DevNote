/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Legacy scales preserved for unredesigned secondary pages
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        dark: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
        },
        // DevNote Midnight Studio Brand & Semantic Tokens
        dn: {
          midnight: '#08090D',
          studio: '#13141C',
          elevatedRaw: '#20212B',
          violet: '#8B5CF6',
          highlight: '#B9A4FF',
          canvas: 'var(--dn-bg-canvas)',
          surface: 'var(--dn-bg-surface)',
          elevated: 'var(--dn-bg-elevated)',
          subtle: 'var(--dn-bg-subtle)',
          muted: 'var(--dn-bg-muted)',
          ink: 'var(--dn-text-primary)',
          'ink-secondary': 'var(--dn-text-secondary)',
          'ink-muted': 'var(--dn-text-muted)',
          border: 'var(--dn-border-default)',
          'border-subtle': 'var(--dn-border-subtle)',
          'border-strong': 'var(--dn-border-strong)',
          brand: 'var(--dn-brand-primary)',
          'brand-btn': 'var(--dn-brand-primary-btn)',
          'brand-hover': 'var(--dn-brand-primary-hover)',
          'brand-fg': 'var(--dn-brand-primary-fg)',
          accent: 'var(--dn-accent-highlight)',
          'accent-text': 'var(--dn-brand-primary-text)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        'dn-sm': 'var(--dn-radius-sm)',
        'dn-md': 'var(--dn-radius-md)',
        'dn-lg': 'var(--dn-radius-lg)',
        'dn-xl': 'var(--dn-radius-xl)',
      },
      transitionTimingFunction: {
        'dn-standard': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        'dn-fast': '120ms',
        'dn-base': '200ms',
        'dn-slow': '320ms',
      },
    },
  },
  plugins: [],
};
