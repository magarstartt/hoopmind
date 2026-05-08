import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        court: {
          orange: "#ff7a1a",
          amber: "#ffb347",
          lime: "#b6ff5b",
          steel: "#9aa4b2",
          cyan: "#31d5ff"
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 34px rgba(255, 122, 26, 0.25)",
        "glow-strong": "0 0 54px rgba(255, 122, 26, 0.42)"
      },
      backgroundImage: {
        "court-grid":
          "linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)",
        "radial-court":
          "radial-gradient(circle at 30% 10%, rgba(255, 122, 26, 0.28), transparent 28%), radial-gradient(circle at 80% 0%, rgba(49, 213, 255, 0.11), transparent 24%)"
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" }
        },
        "flame-flicker": {
          "0%, 100%": { transform: "translateY(0) scale(1)", filter: "blur(0px)" },
          "35%": { transform: "translateY(-2px) scale(1.06)", filter: "blur(0.2px)" },
          "65%": { transform: "translateY(1px) scale(0.96)", filter: "blur(0px)" }
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      },
      animation: {
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        flame: "flame-flicker 1.45s ease-in-out infinite",
        "slide-up": "slide-up 0.65s ease both",
        shimmer: "shimmer 2s linear infinite"
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem"
      }
    }
  },
  plugins: []
};

export default config;
