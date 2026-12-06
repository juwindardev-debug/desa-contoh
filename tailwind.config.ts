import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdf5",
          100: "#d6f9e5",
          200: "#b0f1cf",
          300: "#7ce4b4",
          400: "#43d095",
          500: "#1bb57c",
          600: "#0e9365",
          700: "#0c7554",
          800: "#0d5d44",
          900: "#0c4c39",
          950: "#042b20"
        },
        gold: {
          50: "#fbf7ee",
          100: "#f5ecd4",
          200: "#ebd7a5",
          300: "#dfbb70",
          400: "#d4a24a",
          500: "#c98c33",
          600: "#b06f28",
          700: "#925423",
          800: "#784422",
          900: "#653a20"
        },
        ink: {
          50: "#f6f7f9",
          100: "#eceef2",
          200: "#d4d9e2",
          300: "#aeb7c8",
          400: "#8290a8",
          500: "#62718d",
          600: "#4e5a74",
          700: "#40495e",
          800: "#383f50",
          900: "#323745",
          950: "#21242e"
        }
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(11, 93, 68, 0.25)",
        glow: "0 0 0 1px rgba(27, 181, 124, 0.15), 0 20px 60px -20px rgba(11, 93, 68, 0.45)",
        card: "0 1px 3px rgba(16,24,40,0.06), 0 8px 24px -12px rgba(16,24,40,0.12)"
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" }
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" }
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 6s ease-in-out infinite",
        marquee: "marquee 28s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
