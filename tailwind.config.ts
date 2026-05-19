import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        panel: "#121212",
        border: "#222",
        muted: "#888",
        accent: "#22c55e",
      },
    },
  },
  plugins: [],
};

export default config;
