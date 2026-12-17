import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { pln: { DEFAULT: "#0A7EA4", dark: "#075E7B", deep: "#06344A", light: "#E6F4F9", yellow: "#FFC72C" } },
      fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
