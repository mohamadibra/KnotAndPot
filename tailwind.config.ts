import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        terracotta: '#C47A5A',
        sage: '#A3B18A',
        cream: '#FAF3E0',
        charcoal: '#2D2D2D',
        brown: '#3E2C23',
        'terracotta-light': '#D4956E',
        'terracotta-dark': '#A85F3D',
        'sage-light': '#B8C9A0',
        'sage-dark': '#8A9A72',
        'cream-dark': '#EDE3C8',
        'dark-bg': '#1A1412',
        'dark-surface': '#2A2118',
        'dark-card': '#332A22',
        'dark-border': '#4A3F35',
      },
      fontFamily: {
        serif: ['Marcellus', 'Georgia', 'serif'],
        'serif-ar': ['Noto Naskh Arabic', 'Amiri', 'serif'],
        sans: ['Marcellus', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-in-out',
        'fade-in-up': 'fadeInUp 0.6s ease-in-out',
        'slide-in': 'slideIn 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
export default config
