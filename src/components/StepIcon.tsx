import { motion } from "framer-motion";
import { ease } from "../lib/motion";

type Stroke = { d: string; accent?: boolean; fill?: boolean };

/**
 * Hand-built line icons for the three care steps. Outlines draw themselves in when the
 * card enters view, then the lime accents draw and fill.
 */
const icons: Stroke[][] = [
  // 01 — Assessment: a page with a sprout growing from it
  [
    { d: "M32 12h32a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" },
    { d: "M34 28h28" },
    { d: "M34 37h18" },
    { d: "M48 76V56", accent: true },
    { d: "M48 62c0-8 6-13 14-13 0 8-6 13-14 13z", accent: true, fill: true },
    { d: "M48 66c0-6-5-10-12-10 0 6 5 10 12 10z", accent: true, fill: true },
  ],
  // 02 — Physician: a stethoscope whose tubing ends in a heart
  [
    { d: "M30 12v6" },
    { d: "M58 12v6" },
    { d: "M30 18c0 16 7 24 14 24s14-8 14-24" },
    { d: "M44 42v14c0 12 10 20 22 16" },
    { d: "M72 62a8 8 0 1 1-0.01 0" },
    { d: "M72 75.5l-4.6-4.4a3 3 0 0 1 4.6-3.8 3 3 0 0 1 4.6 3.8z", accent: true, fill: true },
  ],
  // 03 — Ongoing care: a vial with a pulse line that blooms into a leaf
  [
    { d: "M40 12h16v8H40z" },
    { d: "M42 20h12v36a6 6 0 0 1-12 0z" },
    { d: "M42 40h12" },
    { d: "M12 76h20l5-10 6 18 5-12 4 4h12", accent: true },
    { d: "M64 76c0-9 7-15 17-15 0 9-7 15-17 15z", accent: true, fill: true },
  ],
];

export function StepIcon({ index, className = "" }: { index: number; className?: string }) {
  const strokes = icons[index] ?? icons[0];
  const outlineCount = strokes.filter((s) => !s.accent).length;
  let accentIndex = 0;

  return (
    <motion.svg
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.6 }}
    >
      {strokes.map((s, i) => {
        const delay = s.accent ? 0.2 + outlineCount * 0.18 + accentIndex++ * 0.2 : i * 0.18;
        return (
          <motion.path
            key={i}
            d={s.d}
            stroke={s.accent ? "#2A9D8F" : "currentColor"}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={{
              hidden: { pathLength: 0, fillOpacity: 0 },
              show: {
                pathLength: 1,
                fillOpacity: s.fill ? 0.85 : 0,
                transition: {
                  pathLength: { duration: 1.4, ease, delay },
                  fillOpacity: { duration: 0.9, ease, delay: delay + 1 },
                },
              },
            }}
            fill={s.fill ? "#2A9D8F" : "none"}
          />
        );
      })}
    </motion.svg>
  );
}
