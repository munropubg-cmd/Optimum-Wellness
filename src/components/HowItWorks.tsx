import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { steps } from "../data/content";
import { ease } from "../lib/motion";
import { openStart } from "../lib/start";
import { FadeUp, SplitReveal } from "./Reveal";
import { Button, Eyebrow } from "./ui";

/** One background per step (generated, one shared mood); it crossfades as the active step changes. */
const BACKGROUNDS = ["/images/gen/hiw-intake.webp", "/images/gen/hiw-review.webp", "/images/gen/hiw-delivery.webp"];
const STEP_MS = 6000;

/**
 * How it works: heading on the left and the button on the right, then three glass step cards over a full-bleed photo.
 * The active step brightens, fills a progress line and swaps the photo behind it. Steps advance on their own while
 * the section is on screen; hovering or tapping a card makes it active and pauses the cycle.
 */
export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [active, inView, paused]);

  return (
    <section ref={ref} id="how-it-works" data-tone="dark" className="relative isolate overflow-hidden bg-night text-cloud">
      {/* Backgrounds: crossfade with a slow settle */}
      <div className="absolute inset-0 -z-10">
        <AnimatePresence initial={false}>
          <motion.img
            key={BACKGROUNDS[active]}
            src={BACKGROUNDS[active]}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.2, ease }, scale: { duration: 6, ease: "linear" } }}
          />
        </AnimatePresence>
        {/* Light scrims: top for the heading row, bottom for the step cards; the middle stays clear */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent via-45% to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent via-40% to-transparent" />
      </div>

      <div className="flex min-h-[100svh] flex-col justify-between gap-16 px-site py-24 md:py-32">
        {/* Top row: eyebrow and heading left, button right */}
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <FadeUp>
              <Eyebrow onDark>How it works</Eyebrow>
            </FadeUp>
            <h2 className="display mt-6 text-[clamp(2.4rem,4.8vw,4.6rem)]">
              <SplitReveal text={"Three steps from\nquestion to *care.*"} />
            </h2>
          </div>
          <FadeUp delay={0.2}>
            <Button
              variant="light"
              href="#start"
              onClick={(e) => {
                e.preventDefault();
                openStart();
              }}
            >
              See if I qualify
            </Button>
          </FadeUp>
        </div>

        {/* Step cards */}
        <ol className="grid gap-3 md:grid-cols-3" onMouseLeave={() => setPaused(false)}>
          {steps.map((s, i) => {
            const on = i === active;
            return (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease, delay: 0.1 + i * 0.12 }}
              >
                <button
                  type="button"
                  onMouseEnter={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  onClick={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  aria-pressed={on}
                  className={`relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border p-6 text-left backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-700 ease-expo md:min-h-[280px] md:p-7 ${
                    on ? "border-white/30 bg-white/[0.16]" : "border-white/10 bg-black/25 hover:bg-white/[0.08]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`display text-[clamp(3rem,4.6vw,4.6rem)] leading-[0.85] transition-colors duration-700 ${on ? "text-cloud" : "text-cloud/40"}`}>
                      0{i + 1}
                    </span>
                    <span className={`mt-1 rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors duration-700 ${on ? "bg-cloud text-navy" : "bg-white/10 text-cloud/70"}`}>
                      {s.meta}
                    </span>
                  </div>

                  <div className="mt-auto pt-12">
                    <h3 className={`text-[clamp(1.4rem,1.8vw,1.75rem)] leading-tight tracking-[-0.03em] transition-colors duration-700 ${on ? "text-cloud" : "text-cloud/70"}`}>
                      {s.title}
                    </h3>
                    {/* Body opens on the active card on desktop; always shown on phones */}
                    <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-expo ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[1fr] opacity-70 md:grid-rows-[0fr] md:opacity-0"}`}>
                      <p className="overflow-hidden pt-3 text-[15px] leading-relaxed text-cloud/80">{s.body}</p>
                    </div>
                  </div>

                  {/* Progress line */}
                  <span className="absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/10 md:inset-x-7">
                    {on && (
                      <motion.span
                        key={`${active}-${paused}`}
                        className="block h-full origin-left bg-lime"
                        initial={{ scaleX: paused ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: paused ? 0 : STEP_MS / 1000, ease: "linear" }}
                      />
                    )}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
