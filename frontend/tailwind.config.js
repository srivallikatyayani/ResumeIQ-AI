/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#09090b', // Obsidian dark slate background
        card: 'rgba(24, 24, 27, 0.6)', // Zinc transparent card backing
        border: 'rgba(63, 63, 70, 0.4)', // Zinc subtle borders
        accent: {
          cyan: '#06b6d4', // Neon Cyan
          purple: '#8b5cf6', // Indigo/Purple accent
          pink: '#ec4899', // Hot Pink
        },
        primary: {
          DEFAULT: '#8b5cf6',
          foreground: '#ffffff'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(6, 182, 212, 0.4)',
        'neon-purple': '0 0 15px rgba(139, 92, 246, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M0 0h40v2h-40zM0 0v40h2v-40z' fill='%2327272a' fill-opacity='0.15'/%3E%3C/svg%3E\")",
      }
    },
  },
  plugins: [],
}
