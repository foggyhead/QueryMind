import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#F5F0E8",
          light: "#FAFAF7",
          hover: "#EDE8DC",
        },
        ink: {
          DEFAULT: "#1A1A1A",
          secondary: "#6B6358",
        },
        border: {
          DEFAULT: "#D4CDB8",
          card: "#E0D9CC",
        },
        terracotta: {
          DEFAULT: "#C84B31",
        },
        forest: {
          DEFAULT: "#2D6A4F",
        },
        amber: {
          DEFAULT: "#D4860A",
        },
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "Courier New", "monospace"],
      },
      borderRadius: {
        DEFAULT: "0",
        none: "0",
        sm: "0",
        md: "0",
        lg: "0",
        xl: "0",
        "2xl": "0",
        "3xl": "0",
        full: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;
