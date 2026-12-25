import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { categories, partners } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { scrollToTarget } from "../lib/smooth";
import { FadeUp } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

type Token = string | { pill: "pulse" | "leaf" | "spark" };

// The statement: short and clean, with two small drawn icons sitting between the words (no boxes).
const STATEMENT: Token[] = [
  ..."A licensed provider reads your whole story".split(" "),
  { pill: "pulse" },
  ..."before anything is prescribed, and a U.S. pharmacy".split(" "),
  { pill: "leaf" },
  ..."takes care of the rest.".split(" "),
];

/** The three trust points, shared by every Section 2 layout. */
export const TRUST = [
  {
    title: "Read by a real provider",
    body: `Your intake goes to a licensed provider with ${partners.provider.name}, an independent physician group. If something needs a closer look, they'll ask.`,
    art: "care" as const,
  },
  {
    title: "A pharmacy you can name",
    body: `If your provider prescribes treatment, ${partners.pharmacy.name}, a licensed U.S. pharmacy, prepares it and sends it to your door in plain packaging.`,
    art: "pharmacy" as const,
  },
  {
    title: "Nothing tucked away",
    body: "Every treatment says what it is, whether it's compounded and that side effects are possible. Individual results vary, and we'll always say so.",
    art: "clarity" as const,
  },
];

export function TrustArt({ kind }: { kind: "care" | "pharmacy" | "clarity" }) {
  return kind === "care" ? <CareArt /> : kind === "pharmacy" ? <PharmacyArt /> : <ClarityArt />;
}

/** Overlapping round photos of the care areas, each a shortcut to its section. */
export function AreaAvatars({ caption = true }: { caption?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center">
        {categories.slice(0, 5).map((c, i) => (
          <motion.button
            key={c.id}
            onClick={() => scrollToTarget(`#${c.id}`)}
            title={c.name}
            aria-label={`See ${c.name}`}
            className="relative -ml-3 h-14 w-14 overflow-hidden rounded-full border-[3px] border-cloud shadow-[0_8px_20px_-10px_rgba(13,42,71,0.5)] first:ml-0 md:h-16 md:w-16"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            whileHover={{ y: -4, zIndex: 10 }}
            viewport={inViewOnce}
            transition={{ duration: 0.8, ease, delay: 0.2 + i * 0.07 }}
            style={{ zIndex: 5 - i }}
          >
            <img src={c.card} alt="" className="h-full w-full object-cover" loading="lazy" />
          </motion.button>
        ))}
        <span className="-ml-3 grid h-14 w-14 place-items-center rounded-full border-[3px] border-cloud bg-navy text-lime md:h-16 md:w-16">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <path d="M8 3v10M3 8h10" />
          </svg>
        </span>
      </div>
      {caption && <p className="text-[15px] text-slate">Every area of care, one honest place to start</p>}
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-cloud pb-24 pt-24 md:pb-36 md:pt-36 px-site">
      <div className="mx-auto flex max-w-[78rem] flex-col items-center text-center">
        <FadeUp>
          <Eyebrow>Before you begin</Eyebrow>
        </FadeUp>
        <Statement />

        <FadeUp delay={0.1} className="mt-12 flex flex-col items-center gap-4">
          <div className="flex items-center">
            {categories.slice(0, 5).map((c, i) => (
              <motion.button
                key={c.id}
                onClick={() => scrollToTarget(`#${c.id}`)}
                title={c.name}
                aria-label={`See ${c.name}`}
                className="relative -ml-3 h-16 w-16 overflow-hidden rounded-full border-[3px] border-cloud shadow-[0_8px_20px_-10px_rgba(13,42,71,0.5)] first:ml-0"
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={{ y: -4, zIndex: 10 }}
                viewport={inViewOnce}
                transition={{ duration: 0.8, ease, delay: 0.2 + i * 0.07 }}
                style={{ zIndex: 5 - i }}
              >
                <img src={c.card} alt="" className="h-full w-full object-cover" loading="lazy" />
              </motion.button>
            ))}
            <span className="-ml-3 grid h-16 w-16 place-items-center rounded-full border-[3px] border-cloud bg-navy text-lime">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <path d="M8 3v10M3 8h10" />
              </svg>
            </span>
          </div>
          <p className="text-[15px] text-slate">Every area of care, one honest place to start</p>
        </FadeUp>
      </div>

      <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
        <TrustCard
          index={0}
          href="/faq"
          icon={<CareArt />}
          title="Read by a real provider"
          body={`Your intake goes to a licensed provider with ${partners.provider.name}, an independent physician group. If something needs a closer look, they'll ask.`}
        />
        <TrustCard
          index={1}
          href="/faq"
          icon={<PharmacyArt />}
          title="A pharmacy you can name"
          body={`If your provider prescribes treatment, ${partners.pharmacy.name}, a licensed U.S. pharmacy, prepares it and sends it to your door in plain packaging.`}
        />
        <TrustCard
          index={2}
          href="/#treatments"
          icon={<ClarityArt />}
          title="Nothing tucked away"
          body="Every treatment says what it is, whether it's compounded and that side effects are possible. Individual results vary, and we'll always say so."
        />
      </div>
    </section>
  );
}

/** Words fill from faint to solid as the reader scrolls; pills pop in as the fill reaches them. */
export function Statement({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const total = STATEMENT.length;

  return (
    <p
      ref={ref}
      className={`display mt-8 max-w-[70rem] text-[clamp(1.85rem,4vw,4rem)] !leading-[1.16] text-navy ${className}`}
      aria-label={STATEMENT.filter((t) => typeof t === "string").join(" ")}
    >
      {STATEMENT.map((t, i) => {
        const start = i / total;
        const end = Math.min(1, (i + 2) / total);
        return typeof t === "string" ? (
          <FillWord key={i} word={t} progress={scrollYProgress} start={start} end={end} />
        ) : (
          <Pill key={i} kind={t.pill} progress={scrollYProgress} at={start} />
        );
      })}
    </p>
  );
}

function FillWord({ word, progress, start, end }: { word: string; progress: MotionValue<number>; start: number; end: number }) {
  const opacity = useTransform(progress, [start, end], [0.15, 1]);
  return (
    <>
      <motion.span aria-hidden style={{ opacity }}>
        {word}
      </motion.span>{" "}
    </>
  );
}

function Pill({ kind, progress, at }: { kind: "pulse" | "leaf" | "spark"; progress: MotionValue<number>; at: number }) {
  const scale = useTransform(progress, [Math.max(0, at - 0.05), at + 0.04], [0.2, 1]);
  const opacity = useTransform(progress, [Math.max(0, at - 0.05), at + 0.04], [0, 1]);
  return (
    <>
      <motion.span aria-hidden style={{ scale, opacity }} className={`mx-[0.04em] inline-block h-[0.78em] translate-y-[0.06em] align-baseline text-cobalt ${kind === "pulse" ? "w-[1.3em]" : "w-[0.78em]"}`}>
        {kind === "pulse" && (
          <svg viewBox="0 0 40 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 13h8l3-7 5 13 4-9 2.5 3H39" opacity="0.18" />
            <motion.path
              d="M1 13h8l3-7 5 13 4-9 2.5 3H39"
              initial={{ pathLength: 0, pathOffset: 0 }}
              animate={{ pathLength: [0, 0.55, 0], pathOffset: [0, 0.2, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </svg>
        )}
        {kind === "leaf" && (
          <motion.svg
            viewBox="0 0 24 24"
            className="h-full w-full"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transformOrigin: "20% 85%" }}
            animate={{ rotate: [-6, 8, -6] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d="M5 19c0-8 5.5-13.5 14-14 .2 8.5-5.5 14-14 14Zm0 0 7-7" />
          </motion.svg>
        )}
        {kind === "spark" && (
          <motion.svg viewBox="0 0 24 24" className="h-full w-full" animate={{ rotate: 360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }}>
            <path d="M12 2.5c.6 5.2 4.3 8.9 9.5 9.5-5.2.6-8.9 4.3-9.5 9.5-.6-5.2-4.3-8.9-9.5-9.5 5.2-.6 8.9-4.3 9.5-9.5Z" fill="currentColor" />
          </motion.svg>
        )}
      </motion.span>{" "}
    </>
  );
}

function TrustCard({ index, icon, title, body, dark, href }: { index: number; icon: ReactNode; title: string; body: string; dark?: boolean; href: string }) {
  return (
    <motion.a
      href={href}
      className={`group relative flex min-h-[340px] flex-col overflow-hidden rounded-[24px] p-7 md:p-8 ${
        dark ? "bg-navy text-cloud" : "border border-navy/[0.07] bg-white text-navy"
      }`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 1.1, ease, delay: index * 0.12 }}
    >
      {dark && <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cobalt/30 blur-3xl" />}
      <div className="relative h-24">{icon}</div>
      <div className="relative mt-auto">
        <span className={`font-label text-[12px] font-medium uppercase tracking-[0.08em] ${dark ? "text-sky" : "text-slate"}`}>0{index + 1}</span>
        <h3 className="mt-3 text-[24px] leading-tight tracking-[-0.03em]">{title}</h3>
        <p className={`mt-3 text-[15.5px] leading-relaxed ${dark ? "text-cloud/75" : "text-ink/70"}`}>{body}</p>
      </div>
      <span
        className={`absolute right-6 top-6 grid h-9 w-9 place-items-center rounded-full border transition-all duration-500 ease-expo group-hover:rotate-[-45deg] ${
          dark ? "border-cloud/20 group-hover:border-lime group-hover:bg-lime group-hover:text-navy" : "border-navy/15 group-hover:border-navy group-hover:bg-navy group-hover:text-cloud"
        }`}
        aria-hidden
      >
        <Arrow className="h-3 w-3" />
      </span>
    </motion.a>
  );
}

/* Small drawn illustrations for the trust cards. Outlines draw in, accents fill after. */

const draw = (delay = 0) => ({
  initial: { pathLength: 0 },
  whileInView: { pathLength: 1 },
  viewport: { once: true, amount: 0.6 },
  transition: { duration: 1.6, ease, delay },
});

/** A cupped hand holding a heart: care first, with a small leaf for the wellness side of the brand. */
export function CareArt() {
  return (
    <svg viewBox="0 0 96 96" className="h-24 w-24 text-navy" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M8 58h12v28H8" {...draw()} />
      <motion.path d="M20 62h10l12 6h14a5 5 0 0 1 0 10H40" {...draw(0.2)} />
      <motion.path d="M20 82h30l28-13a5 5 0 0 0-4.5-8.9L58 66" {...draw(0.35)} />
      <motion.path
        d="M50 50s-15-8.6-15-19a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 10.4-15 19-15 19Z"
        fill="#1F7F74"
        stroke="#1F7F74"
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease, delay: 1 }}
        style={{ transformOrigin: "50% 40px" }}
      />
      <motion.g
        initial={{ rotate: -20, opacity: 0 }}
        whileInView={{ rotate: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease, delay: 1.4 }}
        style={{ transformOrigin: "72px 30px" }}
      >
        <path d="M72 30c0-8 5-13 13-13 0 8-5 13-13 13Zm0 0 6-6" strokeOpacity="0.55" />
      </motion.g>
    </svg>
  );
}

export function PharmacyArt() {
  return (
    <svg viewBox="0 0 96 96" className="h-24 w-24 text-navy" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M14 38 48 22l34 16v34L48 88 14 72V38Z" {...draw()} />
      <motion.path d="M14 38l34 16 34-16M48 54v34" strokeOpacity="0.45" {...draw(0.3)} />
      <motion.path d="M31 30l34 16v12" stroke="#1F7F74" strokeWidth="2" {...draw(0.9)} />
      <motion.g initial={{ y: -18, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: 1.3 }}>
        <rect x="42" y="2" width="12" height="16" rx="2" stroke="#1F7F74" />
        <path d="M42 7h12" stroke="#1F7F74" />
      </motion.g>
    </svg>
  );
}

export function ClarityArt() {
  return (
    <svg viewBox="0 0 96 96" className="h-24 w-24 text-navy" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M24 10h34l14 14v58a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z" {...draw()} />
      <motion.path d="M58 10v14h14" {...draw(0.4)} />
      {[38, 48, 58].map((y, i) => (
        <motion.path key={y} d={`M30 ${y}h${i === 2 ? 22 : 32}`} strokeOpacity="0.45" {...draw(0.6 + i * 0.15)} />
      ))}
      <motion.circle cx="66" cy="68" r="13" fill="#1F7F74" stroke="none" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease, delay: 1.1 }} />
      <motion.path d="M61 68h10M66 63v10" stroke="#F0F6FF" strokeWidth="2" {...draw(1.5)} />
    </svg>
  );
}
