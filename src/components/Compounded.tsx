import { motion } from "framer-motion";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow, FDA_NOTE } from "./ui";

/**
 * Compounded or commercial: three full-photo cards. A simple real-life photo fills each card (generated; nobody holds
 * a product, per LegitScript), the title sits on top, and a glass badge plus one line sit over a soft navy fade at the
 * bottom. Neutral and factual.
 */
const CARDS = [
  {
    title: "Compounded",
    line: "Prepared by a licensed pharmacy for an individual prescription, sometimes in forms you won't find commercially.",
    badge: "Not FDA-approved",
    image: "/images/gen/card-compounded-8k.webp",
    focus: "40% 30%",
  },
  {
    title: "Commercial",
    line: "Made by a manufacturer in set forms and strengths, and approved by the FDA before reaching pharmacies.",
    badge: "FDA-approved",
    image: "/images/gen/card-commercial-8k.webp",
    focus: "62% 30%",
  },
  {
    title: "Labeled for you",
    line: "Every treatment card here is tagged Compounded or Prescription, and its info icon shows the full statement.",
    badge: "On every card",
    image: "/images/gen/card-labeled-8k.webp",
    focus: "50% 30%",
  },
];

export function Compounded() {
  return (
    <section id="compounded" className="bg-white py-24 md:py-36 px-site">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <FadeUp>
          <Eyebrow>Compounded or commercial</Eyebrow>
        </FadeUp>
        <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
          <SplitReveal text={"What compounded\nreally *means.*"} />
        </h2>
      </div>

      <div className="mt-14 grid gap-3 md:mt-20 md:grid-cols-3 md:gap-4">
        {CARDS.map((c, i) => (
          <motion.article
            key={c.title}
            className="group relative flex h-[560px] flex-col items-center overflow-hidden rounded-[28px] bg-night text-center md:h-[620px]"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inViewOnce}
            transition={{ duration: 1.1, ease, delay: i * 0.12 }}
          >
            <img
              src={c.image}
              alt=""
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.04]"
              style={{ objectPosition: c.focus }}
            />
            {/* Soft black at the top for the title and at the bottom for the text */}
            <div aria-hidden className="absolute inset-x-0 top-0 h-[32%] bg-gradient-to-b from-black/40 to-transparent" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-black/80 via-black/45 to-transparent" />

            <h3 className="display relative mt-10 px-6 text-[clamp(1.8rem,2.6vw,2.5rem)] leading-[1.05] text-white">{c.title}</h3>

            <div className="relative mt-auto flex flex-col items-center px-6 pb-9 md:px-8">
              <motion.span
                className="flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-2 text-[12.5px] font-medium text-white backdrop-blur-xl"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inViewOnce}
                transition={{ duration: 0.8, ease, delay: 0.5 + i * 0.12 }}
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-navy">
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="m2.5 6.2 2.3 2.3 4.7-5" />
                  </svg>
                </span>
                {c.badge}
              </motion.span>
              <p className="mt-5 max-w-[19rem] text-[15px] leading-relaxed text-white/85">{c.line}</p>
            </div>
          </motion.article>
        ))}
      </div>

      <FadeUp delay={0.2} className="mx-auto mt-10 max-w-3xl">
        <p className="text-center text-[14px] leading-relaxed text-ink/55">
          {FDA_NOTE} Either way, a licensed provider decides what's clinically appropriate for you.
        </p>
      </FadeUp>
    </section>
  );
}
