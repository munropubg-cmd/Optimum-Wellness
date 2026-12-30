import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { brand } from "../data/content";
import { ease } from "../lib/motion";
import { Eyebrow } from "./ui";

const principles = [
  {
    title: "A provider reads it first",
    body: "Every intake goes to a licensed provider before any prescription is written. They may want more detail, lab results or a conversation before deciding.",
    tag: "Every intake",
  },
  {
    title: "Open about compounding",
    body: "Every compounded treatment is marked on its card. Compounded medications are not FDA-approved, and they are not a generic version of, or a substitute for, any brand-name product.",
    tag: "Every product",
  },
  {
    title: "Straight about side effects",
    body: "Every prescription medication can cause side effects. Your provider tells you what to look out for, and our team is an email away.",
    tag: "Every step",
  },
  {
    title: "Transparent pricing",
    body: "You'll see what a program costs before you commit. No insurance paperwork to chase, and no surprise bills later.",
    tag: "Every program",
  },
];

/**
 * The section pins while the reader scrolls. Each standard takes an equal share of the scroll:
 * its line fills on the left while the card swaps on the right.
 */
export function WhyUs() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const curveRotate = useTransform(scrollYProgress, [0, 1], [-25, 25]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(principles.length - 1, Math.floor(p * principles.length));
    if (next !== active) {
      setDir(next > active ? 1 : -1);
      setActive(next);
    }
  });

  const current = principles[active];

  return (
    <section ref={ref} id="standards" className="relative bg-mist text-navy" style={{ height: `${principles.length * 100}svh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-site">
        <motion.svg
          aria-hidden
          viewBox="0 0 800 800"
          className="pointer-events-none absolute -right-[25%] top-1/2 h-[130%] w-auto -translate-y-1/2 text-cobalt/15 md:-right-[8%]"
          style={{ rotate: curveRotate }}
        >
          {[0, 30, 60, 90, 120].map((o) => (
            <path key={o} d={`M${100 + o} 790 C ${20 + o} 520, ${640 - o} 520, ${540 - o} 300 S ${140 + o} 30, ${430 + o} 0`} fill="none" stroke="currentColor" strokeWidth="1.2" />
          ))}
        </motion.svg>

        <div className="relative grid w-full grid-cols-12 items-center gap-y-10 pt-16 md:gap-x-8">
          <div className="col-span-12 md:col-span-5">
            <Eyebrow>How we work</Eyebrow>
            <h2 className="display mt-6 text-[clamp(2.2rem,4.2vw,4.1rem)]">
              Clear answers at
              <br />
              every single <em>step.</em>
            </h2>

            <ul className="mt-12 hidden space-y-6 md:block">
              {principles.map((p, i) => (
                <PrincipleRow key={p.title} title={p.title} index={i} active={i === active} progress={scrollYProgress} />
              ))}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <div className="relative h-[clamp(340px,52vh,480px)]">
              <AnimatePresence mode="popLayout" custom={dir} initial={false}>
                <motion.article
                  key={active}
                  custom={dir}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[28px] bg-navy p-8 text-cloud md:p-10"
                  variants={{
                    enter: (d: number) => ({ opacity: 0, y: d * 80, scale: 0.96 }),
                    center: { opacity: 1, y: 0, scale: 1 },
                    exit: (d: number) => ({ opacity: 0, y: d * -80, scale: 0.96 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.9, ease }}
                >
                  <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cobalt/35 blur-3xl" />
                  <div className="relative flex items-start justify-between">
                    <span className="text-[clamp(5rem,10vw,8.5rem)] font-light leading-[0.8] tracking-[-0.06em] text-sky">0{active + 1}</span>
                    <span className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-[13px] font-medium text-lime">{current.tag}</span>
                  </div>
                  <div className="relative">
                    <h3 className="text-[clamp(1.7rem,2.8vw,2.6rem)] leading-[1.05] tracking-[-0.04em]">{current.title}</h3>
                    <p className="mt-4 max-w-md text-[16.5px] leading-relaxed text-cloud/75">{current.body}</p>
                    {active === 2 && (
                      <a href={`mailto:${brand.supportEmail}`} className="link-underline mt-5 inline-block text-[15px] text-lime">
                        {brand.supportEmail}
                      </a>
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex gap-2 md:hidden">
              {principles.map((p, i) => (
                <span key={p.title} className={`h-[2px] flex-1 transition-colors duration-500 ${i <= active ? "bg-cobalt" : "bg-navy/15"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PrincipleRow({ title, index, active, progress }: { title: string; index: number; active: boolean; progress: MotionValue<number> }) {
  const n = principles.length;
  const fill = useTransform(progress, [index / n, (index + 1) / n], [0, 1]);
  return (
    <li>
      <div className={`flex items-baseline gap-5 transition-colors duration-500 ${active ? "text-navy" : "text-navy/35"}`}>
        <span className="font-label text-[12px] font-medium uppercase tracking-[0.08em]">0{index + 1}</span>
        <span className="text-[18px] tracking-[-0.02em]">{title}</span>
      </div>
      <span className="mt-3 block h-px bg-navy/10">
        <motion.span className="block h-full origin-left bg-cobalt" style={{ scaleX: fill }} />
      </span>
    </li>
  );
}
