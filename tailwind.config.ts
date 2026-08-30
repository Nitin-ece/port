import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-ibm-sans)", "'IBM Plex Sans'", "sans-serif"],
        mono: ["var(--font-ibm-mono)", "'IBM Plex Mono'", "monospace"],
        display: ["var(--font-space-grotesk)", "'Space Grotesk'", "sans-serif"],
        pixel: ["var(--font-pixel)", "'Press Start 2P'", "monospace"],
        pixelTerm: ["var(--font-pixel-term)", "'VT323'", "monospace"],
        silkscreen: ["var(--font-silkscreen)", "'Silkscreen'", "monospace"],
        pixelify: ["var(--font-pixelify)", "'Pixelify Sans'", "sans-serif"],
      },
      colors: {
        term: {
          bg: "#070a0f",
          green: "#39ff14",
          amber: "#ffb000",
          cyan: "#00f2fe",
          dim: "#4a5568",
        },
        accent: {
          cyan: "#00f2fe",
          teal: "#4facfe",
          amber: "#f6d365",
          orange: "#fda085",
          green: "#2ecc71",
          purple: "#a18cd1",
          rose: "#f093fb",
        },
      },
      boxShadow: {
        glass: "0 16px 40px -8px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(120, 180, 255, 0.18) inset",
        "glow-cyan": "0 0 24px rgba(0, 242, 254, 0.35)",
        "glow-amber": "0 0 24px rgba(254, 182, 0, 0.35)",
        "glow-green": "0 0 24px rgba(57, 255, 20, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
