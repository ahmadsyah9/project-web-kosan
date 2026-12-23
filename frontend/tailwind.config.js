/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
      colors: {
        'kosan-pink-primary': '#E88BA8',
        'kosan-pink-soft': '#F8C8D8',
        'kosan-pink-light': '#FFF1F5',
        'kosan-pink-accent': '#D96B91',
        'kosan-text-primary': '#29232A',
        'kosan-text-secondary': '#77717A',
        'kosan-border-soft': '#F2DCE5',
      },
    },
  },
  plugins: [],
}


