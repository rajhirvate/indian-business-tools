import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f6f5f2",
        ink: "#1c1917",
        muted: "#57534e",
        line: "#e4dfd6",
        navy: "#0b3a82",
        navydark: "#07275c",
      },
    },
  },
  plugins: [],
};

export default config;
