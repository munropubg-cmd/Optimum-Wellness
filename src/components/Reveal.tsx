import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { ease, inViewOnce } from "../lib/motion";

type SplitRevealProps = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount instead of when scrolled into view (used in the hero). */
  immediate?: boolean;
};

/** Plain text of a heading string: drops the *italic* markers and line breaks. */
export const plain = (text: string) => text.replace(/\*/g, "").replace(/\n/g, " ");

/**
 * Words rise out of a mask, one after another. `\n` starts a new line; words wrapped in
 * `*asterisks*` (one or several) are set in the Playfair Display italic accent.
 */
export function SplitReveal({ text, className = "", delay = 0, stagger = 0.07, immediate }: SplitRevealProps) {
  const lines = text.split("\n");
  let wordIndex = 0;
  let italic = false;

  const trigger = immediate
    ? { initial: "hidden", animate: "show" }
    : { initial: "hidden", whileInView: "show", viewport: inViewOnce };

  return (
    <motion.span className={`block ${className}`} aria-label={plain(text)} {...trigger}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((raw, wi) => {
            const i = wordIndex++;
            if (raw.startsWith("*")) italic = true;
            const isItalic = italic;
            if (raw.endsWith("*")) italic = false;
            const word = raw.replace(/\*/g, "");
            return (
              <span key={wi}>
                <span className="inline-block overflow-hidden pb-[0.16em] -mb-[0.16em] align-top">
                  <motion.span
                    className="inline-block will-change-transform"
                    variants={{
                      hidden: { y: "115%", rotate: 3 },
                      show: { y: "0%", rotate: 0, transition: { duration: 1.2, ease, delay: delay + i * stagger } },
                    }}
                  >
                    {isItalic ? <em>{word}</em> : word}
                  </motion.span>
                </span>{" "}
              </span>
            );
          })}
        </span>
      ))}
    </motion.span>
  );
}

type FadeUpProps = { children: ReactNode; delay?: number; y?: number; className?: string };

export function FadeUp({ children, delay = 0, y = 36, className }: FadeUpProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** A hairline that draws itself across when it enters the viewport. */
export function LineDraw({ className = "", delay = 0, origin = "left" }: { className?: string; delay?: number; origin?: "left" | "center" }) {
  return (
    <motion.span
      aria-hidden
      className={`block h-px bg-current opacity-25 ${origin === "left" ? "origin-left" : "origin-center"} ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={inViewOnce}
      transition={{ duration: 1.6, ease, delay }}
    />
  );
}

/** Paragraph whose letters fill in one by one as the reader scrolls through it. */
export function ScrollFill({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const total = text.replace(/\s/g, "").length;
  let charIndex = 0;

  return (
    <p ref={ref} className={`relative ${className}`} aria-label={text}>
      {text.split(" ").map((word, wi) => (
        <span key={wi}>
          <span className="inline-block whitespace-nowrap" aria-hidden>
            {word.split("").map((char) => {
              const i = charIndex++;
              return <FillChar key={i} char={char} progress={scrollYProgress} start={i / total} end={Math.min(1, (i + 4) / total)} />;
            })}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}

function FillChar({ char, progress, start, end }: { char: string; progress: MotionValue<number>; start: number; end: number }) {
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

/** Image slot with a slow parallax drift and a clip-path reveal. */
export function ParallaxMedia({ children, className = "", strength = 10 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);

  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: "inset(12% 0% 12% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={inViewOnce}
      transition={{ duration: 1.6, ease }}
    >
      <motion.div style={{ y }} className="absolute inset-[-12%_0]">
        {children}
      </motion.div>
    </motion.div>
  );
}
