// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          dark: '#174A32',
          DEFAULT: '#236B45',
          light: '#4F8F52',
        },
        leaf: {
          DEFAULT: '#4F8F52',
          fresh: '#76B852',
        },
        mint: {
          DEFAULT: '#E8F5E9',
          soft: '#F2FAF3',
        },
        cream: {
          DEFAULT: '#FAF8F0',
          beige: '#F1E8D5',
        },
        soil: {
          DEFAULT: '#795548',
          light: '#A1887F',
        },
        ink: {
          DEFAULT: '#1F2937',
          muted: '#4B5563',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(23, 74, 50, 0.06)',
        card: '0 10px 30px -5px rgba(23, 74, 50, 0.08)',
        glow: '0 0 0 3px rgba(79, 143, 82, 0.18)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
