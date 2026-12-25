import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { media } from "../data/content";
import { ease } from "../lib/motion";
import { SplitReveal } from "./Reveal";
import { openStart } from "../lib/start";
import { Arrow } from "./ui";

// No punctuation in the heading; the H1 carries the search phrase "telehealth care".
const HEADING = "Telehealth care that\nfits into your life";
const DESCRIPTION = "Licensed providers and a U.S. pharmacy, connected through one private online intake.";
const TRUST = ["Licensed providers", "U.S. pharmacy", "HIPAA-compliant", "No insurance needed", "Discreet shipping if prescribed"];

/**
 * Hero layouts, all with the same two-line heading. The live site uses DEFAULT_VERSION; the picker (local preview only)
 * switches between them.
 *   centre  : heading over the middle (the client-facing choice)
 *   low     : same centred heading, larger, set low so faces stay clear
 *   stagger : larger again, first line left and second line right, copy and button in the space beside it
 */
const VERSIONS = [
  { id: "centre", label: "Centred" },
  { id: "low", label: "A  Centred low" },
  { id: "stagger", label: "B  Staggered" },
] as const;
type Version = (typeof VERSIONS)[number]["id"];
const DEFAULT_VERSION: Version = "centre";
const LINES = HEADING.split("\n");

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [version, setVersion] = useState<Version>(DEFAULT_VERSION);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const pick = (v: Version) => {
    if (video.current) {
      video.current.currentTime = 0;
      video.current.play().catch(() => {});
    }
    setVersion(v);
  };

  const centre = version === "centre";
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
        {/* Neutral scrims only where words sit: behind the header, and under the copy. The film keeps its own colour. */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/45 to-transparent" />
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent ${centre ? "h-[45%] from-black/60" : "h-[72%] from-black/75 via-black/30"}`} />
        {centre && <div className="absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_48%,rgba(0,0,0,0.42),rgba(0,0,0,0))]" />}
      </motion.div>

      <motion.div
        key={version}
        className="flex min-h-[100svh] flex-col px-site pb-8 pt-28 md:min-h-[max(100svh,680px)] md:pb-10"
        style={reduce ? undefined : { y: contentY }}
      >
        {centre && (
          <>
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
          </>
        )}

        {version === "low" && (
          <motion.div className="mt-auto flex flex-col items-center text-center" style={reduce ? undefined : { opacity: fade }}>
            <h1 className="display text-[10.6vw] !leading-[0.94] !tracking-[-0.035em] [text-shadow:0_4px_40px_rgba(0,0,0,0.35)] sm:text-[clamp(3.4rem,min(8.6vw,15.5svh),9.4rem)]">
              <SplitReveal text={HEADING} immediate delay={0.35} stagger={0.06} />
            </h1>
            <motion.p className="mt-4 max-w-[22rem] text-[15.5px] leading-snug text-white/90 sm:max-w-none md:mt-5 md:text-[16.5px]" {...enter(0.8)}>
              {DESCRIPTION}
            </motion.p>
            <motion.div className="mt-6 flex w-full justify-center" {...enter(1)}>
              <HeroButton />
            </motion.div>
          </motion.div>
        )}

        {version === "stagger" && (
          <motion.div className="mt-auto" style={reduce ? undefined : { opacity: fade }}>
            {/* One heading; from desktop up its second line moves right and the copy sits in the space to its left */}
            <div className="grid lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] lg:items-end lg:gap-x-10">
              <h1 className="display contents text-[10.8vw] !tracking-[-0.035em] [text-shadow:0_4px_40px_rgba(0,0,0,0.35)] sm:text-[clamp(3.4rem,min(8.9vw,16svh),9.8rem)]">
                <span className="block !leading-[0.98] lg:col-span-2">
                  <SplitReveal text={LINES[0]} immediate delay={0.35} stagger={0.06} />
                </span>
                <span className="block !leading-[0.98] lg:col-start-2 lg:row-start-2 lg:whitespace-nowrap lg:text-right">
                  <SplitReveal text={LINES[1]} immediate delay={0.55} stagger={0.06} />
                </span>
              </h1>
              <motion.div className="mt-6 flex flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:mt-7 lg:pb-2.5" {...enter(0.95)}>
                <p className="max-w-[24rem] text-[16px] leading-snug text-white/90">{DESCRIPTION}</p>
                <HeroButton />
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Trust strip, set small in mono caps */}
        <motion.ul
          className={`mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/75 md:mt-10 md:text-[12.5px] ${
            version === "stagger" ? "border-t border-white/20 pt-5 md:justify-between" : "justify-center md:gap-x-10"
          }`}
          {...enter(1.1)}
        >
          {TRUST.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </motion.ul>
      </motion.div>

      {import.meta.env.DEV && <VersionPicker value={version} onPick={pick} />}
    </section>
  );
}

/** Local preview only: compares the hero layouts. It is not part of the built site. */
function VersionPicker({ value, onPick }: { value: Version; onPick: (v: Version) => void }) {
  return (
    <div className="absolute right-4 top-[92px] z-30 flex gap-1 rounded-full border border-white/20 bg-black/45 p-1 text-[12px] font-medium backdrop-blur-xl md:right-6">
      {VERSIONS.map((v) => (
        <button
          key={v.id}
          onClick={() => onPick(v.id)}
          aria-pressed={value === v.id}
          className={`whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors md:px-3.5 ${value === v.id ? "bg-white text-black" : "text-white/85 hover:bg-white/15"}`}
        >
          {v.label}
        </button>
      ))}
    </div>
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
