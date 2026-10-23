/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080909",
        paper: "#f3f4ed",
        signal: "#d3ff3f",
      },
    },
  },
  plugins: [],
};
