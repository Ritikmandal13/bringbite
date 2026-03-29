/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF8A00",
          dark: "#FF4D00",
          foreground: "#FFFFFF",
        },
        cream: "#FDFCFB",
        dark: "#03081F",
        muted: "#6B7280",
        success: "#10B981",
      },
      fontFamily: {
        display: ["Outfit", "Space Grotesk", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
