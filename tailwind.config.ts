import type { Config } from "tailwindcss";

export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
    "./app/components/**/*.{vue,js,ts}",
    "./app/layouts/**/*.vue",
    "./app/pages/**/*.vue",
    "./app/app.vue",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#CFB53B",
        "dusty-grape": {
          50: "#f1eff6",
          100: "#e2deed",
          200: "#c5beda",
          300: "#a99dc8",
          400: "#8c7cb6",
          500: "#6f5ca3",
          600: "#594983",
          700: "#433762",
          800: "#2c2541",
          900: "#161221",
          950: "#100d17",
        },
      },
    },
  },
} satisfies Config;
