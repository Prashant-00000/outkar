/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#FBBF24', // amber-400
          DEFAULT: '#F59E0B', // amber-500
          dark: '#D97706', // amber-600
        },
        darkBase: '#1C1917', // stone-900 
        accent: '#DC2626', // red-600
        surface: {
          light: '#FFFFFF',
          DEFAULT: '#FAFAF9', // stone-50
          dark: '#F5F5F4', // stone-100
        },
        textMain: '#1C1917',
        textMuted: '#78716C', // stone-500
      },
      fontFamily: {
        display: ['"Clash Display"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        'solid': '4px 4px 0px 0px rgba(28, 25, 23, 1)', // Neobrutalism shadow
        'solid-sm': '2px 2px 0px 0px rgba(28, 25, 23, 1)',
        'solid-lg': '8px 8px 0px 0px rgba(28, 25, 23, 1)',
      },
    },
  },
  plugins: [],
}
