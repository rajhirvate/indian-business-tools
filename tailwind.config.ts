import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f3f1eb",
        ink: "#12202b",
        muted: "#4e5b66",
        line: "#e4ddd2",
        tint: "#e7f3ee",
        accent: "#0d5c48",
        accentdark: "#094536",
        navy: "#0d5c48",
        navydark: "#094536",
      },
      boxShadow: {
        card: "0 1px 2px rgba(18, 32, 43, 0.04), 0 10px 28px rgba(18, 32, 43, 0.06)",
        slip: "0 1px 2px rgba(18, 32, 43, 0.05), 0 18px 40px rgba(18, 32, 43, 0.08)",
      },
      borderRadius: {
        card: "1rem",
      },
      maxWidth: {
        prose: "70ch",
      },
    },
  },
  plugins: [],
};

export default config;
