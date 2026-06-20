/** @type {import('tailwindcss').Config} */
// Tailwind helps us write nice styles quickly using tiny class names.
// This file tells Tailwind where our pages and components live so it can
// look for those tiny class names and prepare the right CSS for them.
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

