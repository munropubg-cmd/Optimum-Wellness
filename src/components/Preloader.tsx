import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { media } from "../data/content";
import { lockScroll, unlockScroll } from "../lib/smooth";

/** Fired when the cards have opened into the hero, so the film restarts on its four-slice opening frame. */
export const PRELOADED_EVENT = "ow:preloaded";

const MIN_MS = 1500;
const MAX_MS = 4000;
const OPEN_S = 1.05;
const curtain = [0.76, 0, 0.24, 1] as const;
const soft = [0.22, 1, 0.36, 1] as const;

/** The hero film's first frame, cut into its four slices (public/images/stock/pre-*.webp). */
const SLICES = ["/images/stock/pre-1.webp", "/images/stock/pre-2.webp", "/images/stock/pre-3.webp", "/images/stock/pre-4.webp"];

const loadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

type Rect = { left: number; top: number; width: number; height: number };

/** Where each slice sits in the hero: the film is a 1920x1080 frame cover-fitted to the viewport. */
function heroSlices(vw: number, vh: number): Rect[] {
  const s = Math.max(vw / 1920, vh / 1080);
  const w = 480 * s;
  const left = (vw - 1920 * s) / 2;
  const top = (vh - 1080 * s) / 2;
  return [0, 1, 2, 3].map((i) => ({ left: left + i * w, top, width: w, height: 1080 * s }));
}

/** The resting row: four tall cards centred on screen. */
function cardRow(vw: number, vh: number): Rect[] {
  const h = Math.min(vh * 0.5, 460);
  const w = h * (480 / 1080);
  const gap = Math.max(10, Math.min(16, vw * 0.012));
  const total = w * 4 + gap * 3;
  const x0 = (vw - total) / 2;
  const y = (vh - h) / 2;
  return [0, 1, 2, 3].map((i) => ({ left: x0 + i * (w + gap), top: y, width: w, height: h }));
}

/**
 * Opening screen, shown once per visit. No logo, only the film: four tall cards holding the hero's four opening
 * scenes rise in one after another while a fine counter tracks real loading. When the page is ready the cards open
 * out until each one lands exactly on its slice of the hero film, the film restarts on that same frame, and the
 * screen dissolves into the page.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const progress = useMotionValue(0);
  const count = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const bar = useTransform(progress, [0, 100], [0, 1]);
  const [phase, setPhase] = useState<"in" | "open">("in");
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const row = useMemo(() => cardRow(size.w, size.h), [size]);
  const hero = useMemo(() => heroSlices(size.w, size.h), [size]);

  useEffect(() => {
    lockScroll();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const min = reduce ? 300 : MIN_MS;
    let alive = true;
    const run = animate(progress, 86, { duration: min / 1000, ease: [0.33, 0, 0.2, 1] });
    const ready = Promise.all([
      new Promise((r) => setTimeout(r, min)),
      document.fonts?.ready ?? Promise.resolve(),
      ...SLICES.map(loadImage),
      loadImage(media.heroPoster),
    ]);
    Promise.race([ready, new Promise((r) => setTimeout(r, MAX_MS))]).then(() => {
      if (!alive) return;
      run.stop();
      animate(progress, 100, { duration: 0.35, ease: "easeOut" }).then(() => {
        if (!alive) return;
        if (reduce) {
          window.dispatchEvent(new Event(PRELOADED_EVENT));
          done.current();
          return;
        }
        setPhase("open");
        // Once the cards have landed on the film, restart it on the same frame and let the screen go.
        setTimeout(() => {
          if (!alive) return;
          window.dispatchEvent(new Event(PRELOADED_EVENT));
          done.current();
        }, OPEN_S * 1000 + 60);
      });
    });
    return () => {
      alive = false;
      run.stop();
      unlockScroll();
    };
  }, [progress]);

  const open = phase === "open";

  return (
    <motion.div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] overflow-hidden bg-navy text-cloud"
      initial={{ opacity: 1 }}
      animate={{ backgroundColor: open ? "rgba(13,42,71,0)" : "rgba(13,42,71,1)" }}
      transition={{ duration: 0.5, ease: soft, delay: open ? OPEN_S * 0.55 : 0 }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
    >
      {SLICES.map((src, i) => {
        const r = open ? hero[i] : row[i];
        return (
          <motion.div
            key={src}
            className="absolute overflow-hidden"
            initial={{ left: row[i].left, top: row[i].top + 40, width: row[i].width, height: row[i].height, opacity: 0, borderRadius: 18, clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ left: r.left, top: r.top, width: r.width, height: r.height, opacity: 1, borderRadius: open ? 0 : 18, clipPath: "inset(0% 0% 0% 0%)" }}
            transition={
              open
                ? { duration: OPEN_S, ease: curtain, delay: i === 2 ? 0 : 0.06 }
                : { duration: 1, ease: soft, delay: 0.1 + i * 0.09 }
            }
          >
            <motion.img
              src={src}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-cover"
              initial={{ scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ duration: open ? OPEN_S : 1.6, ease: open ? curtain : soft, delay: open ? 0 : 0.1 + i * 0.09 }}
            />
            {/* a light navy veil on the resting cards, lifting as they open */}
            <motion.span
              className="absolute inset-0 bg-navy"
              initial={{ opacity: 0.35 }}
              animate={{ opacity: open ? 0 : 0.18 }}
              transition={{ duration: open ? OPEN_S * 0.8 : 1, ease: soft }}
            />
          </motion.div>
        );
      })}

      {/* Fine counter and hairline under the row; they step aside as the cards open */}
      <motion.div
        className="absolute left-1/2 flex -translate-x-1/2 items-center gap-4"
        style={{ top: row[0].top + row[0].height + 28 }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: open ? 0 : 1, y: open ? 16 : 0 }}
        transition={{ duration: open ? 0.35 : 0.8, ease: soft, delay: open ? 0 : 0.5 }}
      >
        <span className="relative block h-px w-[min(40vw,180px)] overflow-hidden bg-cloud/15">
          <motion.span className="absolute inset-0 origin-left bg-cloud/80" style={{ scaleX: bar }} />
        </span>
        <motion.span className="w-[3ch] font-mono text-[11px] tabular-nums tracking-[0.12em] text-cloud/55">{count}</motion.span>
      </motion.div>
    </motion.div>
  );
}
