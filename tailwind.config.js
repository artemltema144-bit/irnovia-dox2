/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        handwritten: ["Caveat", "Marck Script", "cursive"],
        typewriter: ["Courier Prime", "Courier New", "monospace"],
      },
      backgroundImage: {
        'desk-texture': "url('/background-desk.png')",
      }
    },
  },
  plugins: [],
}