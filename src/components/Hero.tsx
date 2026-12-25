import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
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
 * Hero layouts. The live site uses DEFAULT_VERSION; the picker (local preview only) switches between them.
 *   left   : heading bottom left, text and button bottom right; faces stay clear
 *   line   : one calm line, low and centred
 *   film   : the film opens on its own; the heading arrives once the camera has passed through his eye
 *   centre : the original, heading over the middle
 */
const VERSIONS = [
  { id: "left", label: "1  Bottom left" },
  { id: "line", label: "2  One line" },
  { id: "film", label: "3  Film first" },
  { id: "centre", label: "Before" },
] as const;
type Version = (typeof VERSIONS)[number]["id"];
const DEFAULT_VERSION: Version = "left";
/** Seconds into the film when the camera is inside the eye (version "film"). */
const HEADING_AT = 4.7;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [version, setVersion] = useState<Version>(DEFAULT_VERSION);
  const [arrived, setArrived] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // Version "film": the heading follows the film's clock, with a timer in case autoplay is blocked.
  useEffect(() => {
    if (version !== "film") return;
    setArrived(!!reduce);
    const v = video.current;
    const show = () => v && v.currentTime >= HEADING_AT && setArrived(true);
    v?.addEventListener("timeupdate", show);
    const late = window.setTimeout(() => setArrived(true), (HEADING_AT + 2.5) * 1000);
    return () => {
      v?.removeEventListener("timeupdate", show);
      window.clearTimeout(late);
    };
  }, [version, reduce]);

  const pick = (v: Version) => {
    if (video.current) {
      video.current.currentTime = 0;
      video.current.play().catch(() => {});
    }
    setVersion(v);
  };

  const middle = version === "centre" || version === "film";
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
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent ${middle ? "h-[45%] from-black/60" : "h-[68%] from-black/75 via-black/35 md:h-[62%] md:from-black/70 md:via-black/25"}`} />
        <div
          className={`absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_48%,rgba(0,0,0,0.42),rgba(0,0,0,0))] transition-opacity duration-1000 ${
            version === "centre" || (version === "film" && arrived) ? "opacity-100" : "opacity-0"
          }`}
        />
      </motion.div>

      <motion.div
        key={version}
        className="flex min-h-[100svh] flex-col px-site pb-8 pt-28 md:min-h-[max(100svh,680px)] md:pb-10"
        style={reduce ? undefined : { y: contentY }}
      >
        {version === "left" && (
          <motion.div className="mt-auto grid items-end gap-7 md:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] md:gap-12" style={reduce ? undefined : { opacity: fade }}>
            <h1 className="display text-[11vw] !leading-[0.98] !tracking-[-0.035em] sm:text-[clamp(3rem,6.1vw,6.8rem)]">
              <SplitReveal text={HEADING} immediate delay={0.35} stagger={0.06} />
            </h1>
            <motion.div className="flex flex-col gap-5 md:pb-2" {...enter(0.9)}>
              <p className="max-w-[24rem] text-[16px] leading-snug text-white/90">{DESCRIPTION}</p>
              <HeroButton />
            </motion.div>
          </motion.div>
        )}

        {version === "line" && (
          <motion.div className="mt-auto flex flex-col items-center text-center" style={reduce ? undefined : { opacity: fade }}>
            <h1 className="display text-[8.6vw] !leading-[1.04] !tracking-[-0.03em] sm:text-[clamp(2.4rem,4.1vw,4.4rem)] lg:whitespace-nowrap">
              <span className="lg:hidden">
                <SplitReveal text={HEADING} immediate delay={0.35} stagger={0.06} />
              </span>
              <span aria-hidden className="hidden lg:block">
                <SplitReveal text={HEADING.replace("\n", " ")} immediate delay={0.35} stagger={0.04} />
              </span>
            </h1>
            <motion.p className="mt-3 max-w-[22rem] text-[15.5px] leading-snug text-white/90 sm:max-w-none" {...enter(0.8)}>
              {DESCRIPTION}
            </motion.p>
            <motion.div className="mt-7 flex w-full justify-center" {...enter(1)}>
              <HeroButton />
            </motion.div>
          </motion.div>
        )}

        {middle && (
          <>
            <motion.div className="flex flex-1 flex-col items-center justify-center text-center" style={reduce ? undefined : { opacity: fade }}>
              <motion.div
                initial={false}
                animate={version === "centre" || arrived ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 34, filter: "blur(14px)" }}
                transition={{ duration: arrived ? 1.6 : 0, ease }}
              >
                <h1 className="display text-[9.6vw] !leading-[0.96] !tracking-[-0.03em] [text-shadow:0_4px_40px_rgba(0,0,0,0.4)] sm:text-[clamp(3.2rem,7.8vw,8.4rem)]">
                  {HEADING.split("\n").map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </h1>
                <p className="mx-auto mt-5 max-w-[22rem] text-[15.5px] leading-snug text-white/90 sm:max-w-none md:mt-6">{DESCRIPTION}</p>
              </motion.div>
            </motion.div>
            <motion.div className="flex w-full justify-center" {...enter(0.8)}>
              <HeroButton />
            </motion.div>
          </>
        )}

        {/* Trust strip, set small in mono caps */}
        <motion.ul
          className={`mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/75 md:mt-10 md:text-[12.5px] ${
            version === "left" ? "border-t border-white/20 pt-5 md:justify-between" : "justify-center md:gap-x-10"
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
