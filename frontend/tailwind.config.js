export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent", current: "currentColor",
      ...Object.fromEntries(['background', 'gradient-end', 'surface', 'text', 'text-muted', 'border', 'primary', 'primary-hover', 'on-primary', 'accent', 'success', 'warning', 'danger', 'banner', 'banner-deep', 'on-banner', 'overlay']
        .map((n) => [n, `rgb(var(--${n}) / <alpha-value>)`])),
    },
    extend: {
      // replaces Tailwind's palette, so only these purpose names exist
      borderRadius: { DEFAULT: "6px", lg: "9px", xl: "13px", "2xl": "18px" },
      boxShadow: {
        card: "0 1px 2px rgb(var(--overlay)/.04), 0 6px 18px -6px rgb(var(--overlay)/.10)",
        pop: "0 14px 34px -10px rgb(var(--overlay)/.22)",
      },
      fontFamily: {
        sans: ["Poppins", "Noto Sans Ethiopic Variable", "system-ui", "sans-serif"],
        display: ["Poppins", "Noto Sans Ethiopic Variable", "system-ui", "sans-serif"],
      },
      keyframes: {
        pageIn: { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
        toastIn: { from: { opacity: 0, transform: "translateX(12px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: { page: "pageIn .3s ease-out", toast: "toastIn .25s ease-out" },
    },
  },
};
