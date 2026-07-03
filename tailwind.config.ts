import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a",
        foreground: "#f5f5f0",
        surface: {
          1: "#141414",
          2: "#1a1a1a",
        },
        gold: {
          DEFAULT: "#d4af37",
          light: "#f4d47c",
          muted: "#8a6d1f",
        },
        muted: "#a8a8a0",
        success: "#10b981",
        warning: "#f59e0b",
        error: "#c45c5c",
      },
      fontFamily: {
        serif: ["Playfair Display", "serif"],
        sans: ["Inter", "sans-serif"],
      },
      transitionDuration: {
        DEFAULT: "250ms",
      },
      borderRadius: {
        xl: "12px",
      },
    },
  },
  plugins: [],
};
export default config;
