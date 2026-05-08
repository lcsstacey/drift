/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Georgia", "serif"],
        mono: ["Menlo", "monospace"],
      },
      colors: {
        // Mode backgrounds — see lib/theme.ts for the full token map.
        bg: {
          light: "#faf9f7",
          twilight: "#0a0612",
          night: "#1a0d05",
        },
      },
    },
  },
  plugins: [],
};
