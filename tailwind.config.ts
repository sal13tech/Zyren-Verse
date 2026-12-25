import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./contexts/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        zyren: {
          black: "#0B0B0B",
          charcoal: "#1A1A1A",
          ivory: "#F7F6F2",
          stone: "#EAE8E1",
          muted: "#6B6B68",
        },
      },
    },
  },
  plugins: [],
};

export default config;
