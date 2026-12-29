import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { categories, media, type Category } from "../data/content";
import { ease } from "../lib/motion";
import { ProductArt } from "./Artwork";
import { SplitReveal } from "./Reveal";
import { Arrow } from "./ui";

// No punctuation in the heading; the H1 carries the search phrase "telehealth care".
const HEADING = "Telehealth care that\nfits into your life";
const DESCRIPTION = "Licensed providers and a U.S. pharmacy, connected through one private online intake.";
const TRUST = ["Licensed providers", "U.S. pharmacy", "Private & secure", "No insurance needed", "Discreet shipping if prescribed"];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const enter = (delay: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease, delay } });

  return (
    <section ref={ref} id="top" data-tone="dark" className="relative isolate overflow-hidden bg-night text-white">
      <motion.div
        className="absolute inset-0 -z-10"
        initial={{ clipPath: "inset(5% 5% 5% 5% round 18px)", scale: 1.12 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
        transition={{ duration: 2, ease }}
      >
        <motion.div className="absolute inset-0" style={reduce ? undefined : { y: videoY }}>
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={media.heroVideo}
            poster={media.heroPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
          />
        </motion.div>
        {/* Neutral scrims only where words sit: behind the header, and under the copy. The film keeps its own colour. */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_48%,rgba(0,0,0,0.42),rgba(0,0,0,0))]" />
      </motion.div>

      <motion.div
        className="flex min-h-[100svh] flex-col px-site pb-8 pt-28 md:min-h-[max(100svh,680px)] md:pb-10"
        style={reduce ? undefined : { y: contentY }}
      >
        <motion.div className="flex flex-1 flex-col items-center justify-center text-center" style={reduce ? undefined : { opacity: fade }}>
          <h1 className="display text-[9.6vw] !leading-[0.96] !tracking-[-0.03em] [text-shadow:0_4px_40px_rgba(0,0,0,0.4)] sm:text-[clamp(3.2rem,7.8vw,8.4rem)]">
            <SplitReveal text={HEADING} immediate delay={0.35} stagger={0.06} />
          </h1>
          <motion.p className="mt-5 max-w-[22rem] text-[15.5px] leading-snug text-white/90 sm:max-w-none md:mt-6" {...enter(0.8)}>
            {DESCRIPTION}
          </motion.p>
        </motion.div>
        {/* Seven treatment tiles: one row on desktop, 4 + 3 on tablets, two across on phones */}
        <motion.ul className="mt-10 grid w-full grid-cols-2 gap-2 md:grid-cols-12 md:gap-2.5 xl:grid-cols-7" aria-label="Treatments" {...enter(1)}>
          {categories.map((c, i) => (
            <li key={c.id} className={`xl:col-span-1 ${i < 4 ? "md:col-span-3" : i < 6 ? "md:col-span-4" : "col-span-2 md:col-span-4"}`}>
              <TreatmentTile category={c} />
            </li>
          ))}
        </motion.ul>

        {/* Trust strip, set small in mono caps */}
        <motion.ul
          className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/75 md:mt-7 md:gap-x-10 md:text-[12.5px]"
          {...enter(1.1)}
        >
          {TRUST.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </motion.ul>
      </motion.div>

    </section>
  );
}

/** One care area: its pack, name and "Start", opening that area's own intake. */
function TreatmentTile({ category }: { category: Category }) {
  return (
    <a
      href={category.intakeUrl}
      target="_blank"
      rel="noopener"
      aria-label={`Start ${category.name} intake`}
      className="group flex h-full items-center gap-2.5 rounded-[16px] border border-cloud/15 bg-navy/45 p-2 pr-3 text-left backdrop-blur-xl transition-colors duration-500 ease-expo hover:border-lime/60 hover:bg-navy/65"
    >
      <span className="grid h-12 w-11 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-cloud/15 md:h-14 md:w-[50px]">
        <ProductArt product={category.products[0]} className="h-[92%] w-full transition-transform duration-700 ease-expo group-hover:scale-110" />
      </span>
      <span className="min-w-0">
        <span className="block whitespace-nowrap text-[13.5px] font-medium leading-tight tracking-[-0.01em] text-cloud md:text-[14.5px]">{category.short}</span>
        <span className="mt-1 flex items-center gap-1.5 text-[12px] text-cloud/75 transition-colors duration-500 group-hover:text-lime">
          Start <Arrow direction="up-right" className="h-2.5 w-2.5" />
        </span>
      </span>
    </a>
  );
}
