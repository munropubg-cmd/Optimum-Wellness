import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { categories, links } from "../data/content";
import { ease } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow } from "./ui";

const hrt = categories.find((c) => c.id === "hormone-therapy")!;
const SLIDE_MS = 6000;
const GAP = 8;
const COPIES = 5; // rendered loops of the slide list, so neighbours always exist on both sides

const Tick = () => (
  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-white">
    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="m2.5 6.2 2.3 2.3 4.7-5" />
    </svg>
  </span>
);

/** Dark glass, as on the reference: smoked, blurred, thin light border. */
const Glass = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-[18px] border border-white/15 bg-navy/45 p-4 text-cloud shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)] backdrop-blur-xl ${className}`}>
    {children}
  </div>
);

/** Lummi stock photos, graded into the brand navy/teal in CSS. Process wording stays general. */
const SLIDES: { title: string; note: string; image: string; focus?: string; ui: ReactNode }[] = [
  {
    title: "Order. Test. Review.",
    note: "Order your lab work online, whenever you're ready.",
    image: "/images/stock/labs-order.webp",
    focus: "50% 30%",
    ui: (
      <Glass className="w-[250px]">
        <p className="text-[12px] text-cloud/70">Lab order</p>
        <ul className="mt-3 space-y-2 text-[13.5px]">
          <li className="flex items-center gap-2.5"><Tick /> Placed online</li>
          <li className="flex items-center gap-2.5"><Tick /> Linked to your intake</li>
        </ul>
      </Glass>
    ),
  },
  {
    title: "Handled by a lab.",
    note: "Your sample is processed by a laboratory.",
    image: "/images/stock/labs-sample.webp",
    focus: "50% 35%",
    ui: (
      <Glass className="flex w-[250px] items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M9 3h6M10 3v11a2 2 0 0 0 4 0V3M10 10h4" />
          </svg>
        </span>
        <span>
          <span className="block text-[12px] text-cloud/70">Your sample</span>
          <span className="block text-[14px] font-medium">Processed by the lab</span>
        </span>
      </Glass>
    ),
  },
  {
    title: "Read by your provider.",
    note: "Results are reviewed alongside your health history.",
    image: "/images/stock/labs-review.webp",
    focus: "50% 30%",
    ui: (
      <Glass className="w-[290px]">
        <p className="flex items-center gap-2 text-[12px] text-cloud/75">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-lime text-[10px] font-medium text-white">CT</span>
          Your care team
        </p>
        <p className="mt-2.5 text-[13.5px] leading-snug">Your results are in. Your provider will go over them with you before any treatment decision.</p>
      </Glass>
    ),
  },
  {
    title: "Part of your HRT care.",
    note: "HRT requires a provider evaluation and labs where appropriate.",
    image: "/images/stock/labs-plan.webp",
    focus: "50% 35%",
    ui: (
      <Glass className="w-[250px]">
        <p className="text-[12px] text-cloud/70">Hormone therapy</p>
        <ul className="mt-3 space-y-2 text-[13.5px]">
          <li className="flex items-center gap-2.5"><Tick /> Health history</li>
          <li className="flex items-center gap-2.5"><Tick /> Lab work, where appropriate</li>
          <li className="flex items-center gap-2.5"><Tick /> Provider evaluation</li>
        </ul>
      </Glass>
    ),
  },
];

/**
 * Lab testing, built to the reference slider ("Healthcare without the hassle"): an endless carousel where the active
 * slide is about 77% of the width, its neighbours peek in on both sides, slides are 640px tall with 24px corners and
 * an 8px gap. Each photo is graded into the brand palette and carries a large title top left, a glass note bottom
 * left and a glass interface bottom right. Dots sit bottom left and arrows bottom right.
 */
export function Labs() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const n = SLIDES.length;
  const [pos, setPos] = useState(0); // virtual position; may run past n, then snaps back silently
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const [w, setW] = useState(1300);
  const active = ((pos % n) + n) % n;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (d: number) => {
    setInstant(false);
    setPos((p) => p + d);
  };

  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [pos, inView, paused]);

  // Once a move lands outside the middle copy, jump back by a whole loop without animating.
  const settle = () => {
    if (pos >= n || pos < 0) {
      setInstant(true);
      setPos(((pos % n) + n) % n);
    }
  };

  const phone = w < 768;
  const slideW = Math.round(w * (phone ? 0.86 : 0.77));
  const slideH = phone ? 520 : 640;
  const middle = Math.floor(COPIES / 2) * n;
  const x = (w - slideW) / 2 - (middle + pos) * (slideW + GAP);

  return (
    <section ref={ref} id="labs" className="overflow-hidden bg-cloud py-24 md:py-36">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-site text-center">
        <FadeUp>
          <Eyebrow>Lab testing</Eyebrow>
        </FadeUp>
        <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
          <SplitReveal text={"Your lab work,\nordered *online.*"} />
        </h2>
        <FadeUp delay={0.15}>
          <p className="mx-auto mt-6 max-w-[32rem] text-[16.5px] leading-relaxed text-ink/65">{hrt.note} Order online whenever you're ready, before or during your intake.</p>
        </FadeUp>
      </div>

      <div ref={stage} className="relative mt-14 md:mt-20" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <motion.div
          className="flex"
          style={{ gap: GAP }}
          animate={{ x }}
          transition={instant ? { duration: 0 } : { duration: 0.85, ease }}
          onAnimationComplete={settle}
        >
          {Array.from({ length: COPIES * n }).map((_, k) => {
            const s = SLIDES[k % n];
            const on = k === middle + pos;
            return (
              <div
                key={k}
                role="group"
                aria-roledescription="slide"
                aria-label={`${(k % n) + 1} of ${n}: ${s.title}`}
                aria-hidden={!on}
                onClick={() => !on && go(k - (middle + pos))}
                className={`relative shrink-0 overflow-hidden rounded-[24px] bg-navy ${on ? "" : "cursor-pointer"}`}
                style={{ width: slideW, height: slideH }}
              >
                <img src={s.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.focus ?? "50% 50%" }} />
                {/* Brand grade: pulls every photo into the navy/teal palette, then a soft top and bottom wash for legibility */}
                <div className="absolute inset-0 bg-[#1B4F8A] opacity-20 mix-blend-color" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#123E6B]/25 via-transparent to-[#2A9D8F]/10" />
                <div className="absolute inset-0 bg-gradient-to-b from-navy/40 via-transparent via-35% to-navy/35" />

                <h3 className="absolute left-7 top-7 max-w-[80%] text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white md:left-11 md:top-10">
                  {s.title}
                </h3>

                <AnimatePresence>
                  {on && (
                    <>
                      <motion.div
                        key="note"
                        className="absolute bottom-7 left-7 hidden max-w-[260px] sm:block md:bottom-10 md:left-11"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.3 }}
                      >
                        <Glass className="text-[15px] leading-snug">{s.note}</Glass>
                      </motion.div>
                      <motion.div
                        key="ui"
                        className="absolute bottom-6 right-6 md:bottom-10 md:right-11"
                        initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease, delay: 0.45 }}
                      >
                        {s.ui}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Controls: dots left, arrows right, aligned to the active slide's edges */}
        <div className="mx-auto mt-6 flex items-center justify-between" style={{ width: slideW }}>
          <div className="flex gap-2">
            {SLIDES.map((s, k) => (
              <button
                key={s.title}
                onClick={() => go(k - active)}
                aria-label={`Show ${s.title}`}
                className={`h-2 rounded-full transition-all duration-500 ${k === active ? "w-7 bg-navy" : "w-2 bg-navy/25 hover:bg-navy/45"}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {([-1, 1] as const).map((d) => (
              <button
                key={d}
                onClick={() => go(d)}
                aria-label={d === -1 ? "Previous slide" : "Next slide"}
                className="grid h-11 w-11 place-items-center rounded-full border border-navy/15 bg-white text-navy transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-cloud"
              >
                <Arrow direction={d === -1 ? "left" : "right"} className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-3 px-site">
        <Button href={links.labOrder} variant="lime">
          Order labs
        </Button>
        <Button href={hrt.intakeUrl} variant="outline">
          See if I qualify
        </Button>
      </div>
    </section>
  );
}
