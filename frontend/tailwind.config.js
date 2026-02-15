/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#000000",
        card: "#050510",
        accent: "#003366",
        primary: "#003366",
        secondary: "#001f3f",
      }
    },
  },
  plugins: [],
}
