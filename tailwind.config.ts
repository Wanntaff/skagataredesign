import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg)",
        "canvas-alt": "var(--bg-alt)",
        surface: "var(--surface)",
        "surface-secondary": "var(--surface-secondary)",
        ink: "var(--text)",
        "ink-secondary": "var(--text-secondary)",
        hairline: "var(--hairline)",
        brand: {
          50: "var(--brand-50)",
          400: "var(--brand-400)",
          600: "var(--brand-600)",
          700: "var(--brand-700)",
          ink: "var(--brand-ink)",
          "ink-hover": "var(--brand-ink-hover)",
        },
        "gold-accent": "var(--gold-500)",
        // Aligned semantic aliases for existing sub-routes and CMS views (Legacy Skagata Jade-Emerald)
        skagata: {
          50: "#E4F5EE",
          100: "#C5EBD9",
          200: "#96DBC0",
          300: "#58C89E",
          400: "#02AB68",
          500: "#007249",
          600: "#007249",
          700: "#005A39",
          800: "#054834",
          900: "#043828",
          950: "#02261B",
          deep: "#054834",
          gold: "#E7B416",
          goldlight: "#F1CC56",
        },
        emerald: {
          50: "#E4F5EE",
          100: "#C5EBD9",
          200: "#96DBC0",
          300: "#58C89E",
          400: "#02AB68",
          500: "#007249",
          600: "#007249",
          700: "#005A39",
          800: "#054834",
          900: "#043828",
          950: "#02261B",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          '"SF Pro Text"',
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        aksara: ["var(--font-aksara)", '"Noto Sans Javanese"', "sans-serif"],
      },
      fontSize: {
        display: [
          "clamp(2.75rem, 7vw, 5.5rem)",
          { lineHeight: "1.04", letterSpacing: "-0.03em", fontWeight: "600" },
        ],
        h2: [
          "clamp(2rem, 4.5vw, 3.5rem)",
          { lineHeight: "1.08", letterSpacing: "-0.025em", fontWeight: "600" },
        ],
        h3: [
          "1.75rem",
          { lineHeight: "1.18", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        body: ["1.0625rem", { lineHeight: "1.47" }],
        caption: ["0.8125rem", { lineHeight: "1.38" }],
      },
      borderRadius: {
        control: "12px",
        card: "20px",
        panel: "24px",
        bento: "28px",
        hero: "32px",
        pill: "999px",
      },
      boxShadow: {
        "apple-sm": "var(--shadow-sm)",
        "apple-card": "var(--shadow-card)",
        "apple-float": "var(--shadow-float)",
        sm: "0 1px 2px rgba(0, 0, 0, 0.04)",
        DEFAULT: "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06)",
        md: "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06)",
        lg: "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06), 0 24px 64px rgba(0, 0, 0, 0.06)",
        xl: "0 2px 6px rgba(0, 0, 0, 0.05), 0 12px 32px rgba(0, 0, 0, 0.08), 0 28px 64px rgba(0, 0, 0, 0.08)",
        "2xl": "0 2px 6px rgba(0, 0, 0, 0.05), 0 12px 32px rgba(0, 0, 0, 0.08), 0 28px 64px rgba(0, 0, 0, 0.08)",
      },
      maxWidth: {
        apple: "1200px",
        prose: "65ch",
        reading: "68ch",
      },
      transitionTimingFunction: {
        apple: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
