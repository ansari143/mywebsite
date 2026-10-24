import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // 12px labels were hard to read on phones; xs is 13px across the site.
      fontSize: { xs: ["0.8125rem", { lineHeight: "1.25rem" }] },
    },
  },
  plugins: [],
} satisfies Config;
