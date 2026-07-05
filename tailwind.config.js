/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#2F4F46",
        olive: "#7CB342",
        mustard: "#F4C542",
        "mustard-dark": "#D9A61E",
        offwhite: "#F8F8F5",
        charcoal: "#1C1C1C",
        muted: "#6B7280",
      },
      fontFamily: {
        heading: ["var(--font-poppins)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(47,79,70,0.12)",
        glow: "0 0 40px rgba(244,197,66,0.45)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        glowPulse: {
          "0%,100%": { boxShadow: "0 0 20px rgba(244,197,66,0.5)" },
          "50%": { boxShadow: "0 0 45px rgba(244,197,66,0.9)" },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(30px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        glowPulse: "glowPulse 2.5s ease-in-out infinite",
        fadeUp: "fadeUp 0.8s ease forwards",
      },
    },
  },
  plugins: [],
};
