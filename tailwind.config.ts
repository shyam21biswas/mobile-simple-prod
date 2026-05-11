import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff1f4',
          100: '#ffe0e7',
          200: '#ffc0cf',
          300: '#ff9eb6',
          400: '#ff6d91',
          500: '#ff385c',
          600: '#e00b41',
          700: '#c13515',
          800: '#9f203b',
          900: '#7b1730',
        },
      },
      boxShadow: {
        soft: 'rgba(0, 0, 0, 0.02) 0 0 0 1px, rgba(0, 0, 0, 0.04) 0 2px 6px, rgba(0, 0, 0, 0.1) 0 4px 8px',
        glow: '0 0 0 1px rgba(255, 56, 92, 0.08), 0 24px 80px -30px rgba(255, 56, 92, 0.22)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at top left, rgba(255,56,92,0.14), transparent 28%), radial-gradient(circle at top right, rgba(255,184,196,0.22), transparent 28%), linear-gradient(to bottom, rgba(255,255,255,1), rgba(255,250,251,1))',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
