/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "system-ui", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
      },
      colors: {
        // Inti brand: putih bersih, hitam tegas, pink berani
        'ink': '#111111',
        'ink-soft': '#3F3B42',
        'paper': '#FFFFFF',
        'blush': '#FFF6F9',        // latar halaman, nyaris putih
        'blush-deep': '#FBEDF3',   // blok lembut
        'rose-line': '#EFDAE6',    // garis / border halus
        'pink-mid': '#F19CBB',
        'pink-vivid': '#E8215A',   // aksen utama yang pop
        'pink-deep': '#C4174A',
        'text-main': '#16121A',
        'text-sub': '#6E6672',
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
    },
  },
  plugins: [],
}
