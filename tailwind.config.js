/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Optimum Wellness palette (brief section 5: navy #1B4F8A, teal #2A9D8F, near black, slate, light blue, white).
        // Token names are roles, not hues.
        navy: "#0D2A47", // deep brand navy: primary dark background
        night: "#0C0E11", // neutral near-black: base behind photos and film, so scrims never tint them
        steel: "#143A60", // navy, one step lighter: secondary dark background
        slate: "#4A5568", // slate gray: muted text on light
        cobalt: "#1F7F74", // deep teal: readable accent on light backgrounds
        sky: "#8FD3C9", // soft aqua (from the logo): accent on dark backgrounds
        lime: "#2A9D8F", // brand teal: buttons and signature accents
        cloud: "#F0F6FF", // brand light blue: light sections and type on dark
        mist: "#E3EDF9", // alternating light sections
        haze: "#D6E4F4", // one step deeper
        ink: "#0A0A0A",
        ocean: "#1B4F8A", // brand navy (logo wordmark): headings accents, gradients // near black: body type on light
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ['"Inter Tight"', "Inter", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
        serif: ['"Playfair Display"', "Georgia", "serif"],
        label: ["Inter", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        spinslow: { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        float: "float 6s ease-in-out infinite",
        spinslow: "spinslow 14s linear infinite",
      },
    },
  },
  plugins: [],
};
