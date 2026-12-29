import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { media } from "../data/content";
import { ease } from "../lib/motion";
import { SplitReveal } from "./Reveal";
import { openStart } from "../lib/start";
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
        <motion.div className="flex w-full justify-center" {...enter(1)}>
          <HeroButton />
        </motion.div>

        {/* Trust strip, set small in mono caps */}
        <motion.ul
          className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/75 md:mt-10 md:gap-x-10 md:text-[12.5px]"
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

/**
 * The hero's one call to action: a wide white capsule. The label sits centred; a teal disc (the brand colour) carries the arrow
 * on the right and slides across on hover while the label rolls up.
 */
function HeroButton() {
  return (
    <a
      href="#start"
      onClick={(e) => {
        e.preventDefault();
        openStart();
      }}
      className="group relative flex h-[54px] w-full max-w-[360px] items-center justify-center overflow-hidden rounded-full bg-white pl-8 pr-[64px] text-navy shadow-[0_18px_50px_-20px_rgba(0,0,0,0.55)] transition-colors duration-500 ease-expo hover:bg-cloud md:h-[56px] md:max-w-[400px]"
    >
      <span aria-hidden className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-lime/15 to-transparent transition-transform duration-[1200ms] ease-expo group-hover:translate-x-[120%]" />
      <span className="relative block overflow-hidden text-[14px] font-medium uppercase tracking-[0.08em] md:text-[15px]">
        <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">See if I qualify</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0">
          See if I qualify
        </span>
      </span>
      <span className="absolute right-1.5 top-1/2 grid h-[42px] w-[42px] -translate-y-1/2 place-items-center rounded-full bg-lime text-white transition-transform duration-700 ease-expo group-hover:rotate-[-45deg] md:h-[44px] md:w-[44px]">
        <Arrow className="h-3.5 w-3.5" />
      </span>
    </a>
  );
}
