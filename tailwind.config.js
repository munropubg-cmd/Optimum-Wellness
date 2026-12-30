/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark spa palette (revision request, December 2026): dark brown, olive charcoal, cream, gold, dark gold.
        // Token names are roles kept from the first build, not hues.
        navy: "#1D1814", // dark brown: main dark background, body headings, text on gold buttons
        night: "#15110E", // a shade deeper: base behind photos and film
        steel: "#2E322C", // olive charcoal: alternative dark background
        slate: "#6A5F54", // warm grey: muted text on light
        cobalt: "#9A7333", // dark gold: small gold text and icons on cream
        sky: "#F3DFA8", // pale gold: soft accent on dark
        lime: "#EBCB82", // gold: buttons and accents (always with dark brown text)
        cloud: "#F6F2EB", // cream: light sections and type on dark
        mist: "#EDE6DA", // alternating light panels
        haze: "#E2D8C8", // one step deeper
        paper: "#F6F2EB", // cream too: the client wants every light section in this one cream
        ink: "#1D1814", // body type on light
        ocean: "#8A662C", // deeper gold for small filled shapes with white text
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
