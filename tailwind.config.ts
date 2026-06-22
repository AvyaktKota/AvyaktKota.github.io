import type { Config } from "tailwindcss";

/**
 * Design tokens live here so colors/fonts stay consistent across components.
 * The palette is intentionally narrow: near-black canvas, off-white ink,
 * and a single technical accent (signal cyan) used with restraint.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#070809",
        surface: "#0d0f12",
        elevated: "#13161a",
        line: "#22272e",
        ink: "#f2f4f5",
        muted: "#9aa3ad",
        faint: "#5d666f",
        accent: "#38e1c8",
        "accent-dim": "#1c8c7c",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        content: "72rem",
      },
      keyframes: {
        "grid-fade": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.7" },
        },
      },
      animation: {
        "grid-fade": "grid-fade 8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
