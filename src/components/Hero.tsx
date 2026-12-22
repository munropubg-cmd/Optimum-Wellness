import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { media } from "../data/content";
import { ease } from "../lib/motion";
import { PRELOADED_EVENT } from "./Preloader";
import { SplitReveal } from "./Reveal";
import { openStart } from "../lib/start";
import { Arrow } from "./ui";

// Minimal, after the reference: no punctuation in the heading, plain sans. Proportions are measured, not guessed:
// line two runs ~0.78 of line one (reference 0.75), and the description is set to the same width as line two
// (672px vs 686px at 1300px wide; the reference ties them the same way). The H1 carries the search phrase "telehealth care".
const HEADING = "Telehealth care that\nfits into your life";
const DESCRIPTION = "Licensed providers and a U.S. pharmacy, connected through one private online intake.";
const TRUST = ["Licensed providers", "U.S. pharmacy", "HIPAA-compliant", "No insurance needed", "Discreet shipping if prescribed"];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const video = useRef<HTMLVideoElement>(null);

  // When the opening screen lifts, start the film from its four-slice opening so the reveal lands on it.
  useEffect(() => {
    const restart = () => {
      const v = video.current;
      if (!v) return;
      v.currentTime = 0;
      v.play().catch(() => {});
    };
    window.addEventListener(PRELOADED_EVENT, restart);
    return () => window.removeEventListener(PRELOADED_EVENT, restart);
  }, []);

  return (
    <section ref={ref} id="top" className="relative isolate overflow-hidden bg-navy text-cloud">
      {/* Phones: the hero runs taller than the screen (copy, then the stacked cards). The video fills the first screen and fades into the section colour behind the lower cards. */}
      <motion.div
        className="absolute inset-x-0 top-0 -z-10 h-[100svh] md:inset-0 md:h-auto"
        initial={{ clipPath: "inset(5% 5% 5% 5% round 18px)", scale: 1.12 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
        transition={{ duration: 2, ease }}
      >
        <motion.div className="absolute inset-0" style={reduce ? undefined : { y: videoY }}>
          <video
            ref={video}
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
        {/* Navy wash keeps white type readable over every scene of the reel */}
        <div className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_48%,rgba(13,42,71,0.38),rgba(13,42,71,0.08))]" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/35 via-transparent to-navy/70" />
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-b from-transparent via-navy/70 to-navy md:hidden" />
      </motion.div>

      <motion.div
        className="flex min-h-[100svh] flex-col items-center px-site pb-10 pt-32 text-center md:min-h-[max(100svh,760px)] md:pb-14"
        style={reduce ? undefined : { y: contentY }}
      >
        {/* Eyebrow, heading and description sit in the optical centre; the button anchors the bottom. */}
        <motion.div className="flex flex-1 flex-col items-center justify-center" style={reduce ? undefined : { opacity: fade }}>
          <h1 className="display [text-shadow:0_4px_40px_rgba(13,42,71,0.5)] text-[9.6vw] !leading-[0.96] !tracking-[-0.03em] sm:text-[clamp(3.2rem,7.8vw,8.4rem)]">
            <SplitReveal text={HEADING} immediate delay={0.35} stagger={0.06} />
          </h1>

          <motion.p
            className="mt-5 max-w-[22rem] text-[15px] leading-snug text-cloud/90 sm:max-w-none md:mt-6 md:text-[15.5px]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease, delay: 0.8 }}
          >
            {DESCRIPTION}
          </motion.p>
        </motion.div>

        <motion.div
          className="mt-12 flex w-full flex-col items-center gap-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease, delay: 1.0 }}
        >
          <HeroButton />
          {/* Trust strip, set small in mono caps */}
          <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-[11.5px] uppercase tracking-[0.06em] text-cloud/75 md:mt-8 md:gap-x-10 md:text-[12.5px]">
            {TRUST.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </motion.div>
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
