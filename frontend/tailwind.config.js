/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#071426",
          900: "#0b1f3a",
          800: "#12294a",
          700: "#1b3a63",
        },
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          600: "#0f766e",
          700: "#0d5f59",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
