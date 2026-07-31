/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1E3A8A", light: "#2563EB", dark: "#1e3a8a" },
      },
      fontFamily: { sans: ["Inter", "DM Sans", "sans-serif"] },
    },
  },
  plugins: [],
};
