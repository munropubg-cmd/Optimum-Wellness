import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { brand, media } from "../data/content";
import { ease } from "../lib/motion";
import { lockScroll, unlockScroll } from "../lib/smooth";
import { Logo } from "./ui";

const MIN_MS = 1900;
const MAX_MS = 4500;
const PANELS = 5;
const curtain = [0.76, 0, 0.24, 1] as const;

const loadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

/**
 * Opening screen. The logo sharpens into place while a large counter runs from 00 to 100 with the page
 * actually loading (it holds near the end until fonts and the hero poster are ready). Then the screen splits
 * into vertical panels that lift away one after another to reveal the hero.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const progress = useMotionValue(0);
  const count = useTransform(progress, (v) => String(Math.round(v)).padStart(2, "0"));
  const bar = useTransform(progress, [0, 100], [0, 1]);

  useEffect(() => {
    lockScroll();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    // Run to 90 over the minimum time, then wait for the real assets before finishing.
    const run = animate(progress, 90, { duration: (reduce ? 400 : MIN_MS) / 1000, ease: [0.33, 0, 0.2, 1] });
    const ready = Promise.all([
      new Promise((r) => setTimeout(r, reduce ? 400 : MIN_MS)),
      document.fonts?.ready ?? Promise.resolve(),
      loadImage(media.heroPoster),
    ]);
    Promise.race([ready, new Promise((r) => setTimeout(r, MAX_MS))]).then(() => {
      if (!alive) return;
      run.stop();
      animate(progress, 100, { duration: 0.45, ease: "easeOut" }).then(() => alive && setTimeout(() => done.current(), 180));
    });
    return () => {
      alive = false;
      run.stop();
      unlockScroll();
    };
  }, [progress]);

  return (
    <motion.div role="status" aria-label={`Loading ${brand.name}`} className="fixed inset-0 z-[100] overflow-hidden text-cloud"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0.999, transition: { duration: 1.4 } }}
    >
      {/* Background panels: they lift away left to right on exit. */}
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: PANELS }).map((_, i) => (
          <motion.div
            key={i}
            className="h-full flex-1 bg-navy"
            style={{ marginLeft: i ? -1 : 0 }}
            exit={{ y: "-100%", transition: { duration: 0.95, ease: curtain, delay: 0.12 + i * 0.06 } }}
          />
        ))}
      </div>

      <motion.div className="absolute inset-0" exit={{ opacity: 0, y: -24, transition: { duration: 0.45, ease } }}>
        {/* Soft breathing glow behind the logo */}
        <motion.div
          aria-hidden
          className="absolute inset-0 m-auto h-[70vmin] w-[70vmin] rounded-full bg-[radial-gradient(circle,rgba(42,157,143,0.28)_0%,rgba(20,58,96,0.2)_45%,transparent_70%)]"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.92, 1.06, 0.92] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: "blur(14px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.4, ease, delay: 0.15 }}
          >
            <Logo onDark layout="stacked" className="h-36 md:h-48" />
          </motion.div>
        </div>

        {/* Bottom row: counter left, tagline right */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-site pb-8 md:pb-10">
          <motion.span
            className="font-sans text-[clamp(4.5rem,13vw,11rem)] font-light leading-[0.8] tracking-[-0.06em] tabular-nums text-cloud"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease }}
          >
            {count}
          </motion.span>
          <motion.p
            className="mb-2 max-w-[12rem] text-right font-label text-[11px] font-medium uppercase leading-relaxed tracking-[0.24em] text-cloud/55 md:max-w-none md:text-[12px]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.5 }}
          >
            {brand.tagline}
          </motion.p>
        </div>

        {/* Progress line along the very bottom */}
        <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-lime" style={{ scaleX: bar }} />
      </motion.div>
    </motion.div>
  );
}
