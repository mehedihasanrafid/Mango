/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        orchard: {
          cream: '#FDFBF7',
          dark: '#1B4332',
          mid: '#2D6A4F',
          gold: '#F59E0B',
          amber: '#D97706',
        },
      },
      fontFamily: {
        bengali: [
          '"Noto Sans Bengali"',
          '"Hind Siliguri"',
          '"SolaimanLipi"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
