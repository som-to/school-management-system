/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1877F2",
          dark: "#0F5FD0",
          light: "#E8F1FE",
          tint: "rgba(24,119,242,0.06)",
        },
        navy: {
          DEFAULT: "#0A3D7A",
          dark: "#072C58",
          light: "#0E4A93",
        },
        gold: {
          DEFAULT: "#F0A500",
          light: "#FFC947",
          dark: "#C98A00",
          tint: "rgba(240,165,0,0.12)",
        },
        ink: "#1A1D23",
        muted: "#6B7280",
        line: "#E2E8F0",
        canvas: "#F0F4FA",
        success: "#16A34A",
        warning: "#D97706",
        error: "#DC2626",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.03em",
        tighter: "-0.02em",
        tightish: "-0.01em",
        label: "0.08em",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        card: "0 1px 3px rgba(16,24,40,0.06), 0 1px 2px rgba(16,24,40,0.04)",
        md: "0 4px 12px rgba(16,24,40,0.08)",
        lg: "0 12px 32px rgba(16,24,40,0.12)",
        gold: "0 8px 24px rgba(240,165,0,0.35)",
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #0A3D7A 0%, #1877F2 100%)",
        "navy-gradient": "linear-gradient(160deg, #0A3D7A 0%, #072C58 100%)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-fast": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "draw-check": {
          "0%": { strokeDashoffset: "48" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        "fade-in": "fade-in 0.4s ease-out forwards",
        "fade-in-fast": "fade-in-fast 0.25s ease-out forwards",
        "slide-in-right": "slide-in-right 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
        "scale-in": "scale-in 0.2s ease-out forwards",
        float: "float 5s ease-in-out infinite",
        "draw-check": "draw-check 0.6s ease-out 0.2s forwards",
      },
    },
  },
  plugins: [],
};
