import { motion } from "framer-motion";
import { partners } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp } from "./Reveal";
import { Eyebrow } from "./ui";

/**
 * Section 2: one large sentence that rises in word by word, with an animated pulse icon after "Online care" and
 * a round photo after "licensed providers", then three cards with cut-out visuals (placeholders until step 4). The photo is a placeholder until
 * the new imagery is generated.
 */

// "\n" marks a line break on desktop (lg and up), so the sentence always sits on three lines there.
type Piece = string | { icon: "pulse" } | { img: string };
const SENTENCE: Piece[] = [
  "Online care",
  { icon: "pulse" },
  "that feels personal,",
  "\n",
  "from licensed providers",
  { img: "/images/stills/hair-coast.webp" },
  "and a U.S.",
  "\n",
  "pharmacy you can actually name.",
];

/** Three cards after the sentence (after LifeMD's "Why choose" layout): centred title, a cut-out with a glass badge, one line. */
const CARDS: { title: string; badge: string; line: string; visual: "phone" | "person" | "vial"; tint: string }[] = [
  {
    title: "Private intake",
    badge: "At your own pace",
    line: "Answer a few questions about your health from any device, whenever it suits you.",
    visual: "phone",
    tint: "#DFEAF7",
  },
  {
    title: "Provider review",
    badge: "Licensed provider",
    line: `A licensed provider with ${partners.provider.name} reads your intake before anything is prescribed.`,
    visual: "person",
    tint: "#DDF1ED",
  },
  {
    title: "Licensed pharmacy",
    badge: "Ships discreetly",
    line: `If you're prescribed treatment, ${partners.pharmacy.name} prepares it and ships it to your door.`,
    visual: "vial",
    tint: "#E6E9F4",
  },
];

export function IntroInline() {
  let w = 0;
  return (
    <section id="about" className="bg-cloud py-24 md:py-36 px-site">
      <FadeUp className="flex justify-center">
        <Eyebrow>Before you begin</Eyebrow>
      </FadeUp>
      <motion.p
        className="display mx-auto mt-8 max-w-[68rem] text-center text-[clamp(2rem,4.6vw,4.6rem)] !leading-[1.12] text-navy [text-wrap:wrap] lg:max-w-none"
        initial="hidden"
        whileInView="show"
        viewport={inViewOnce}
      >
        {SENTENCE.map((piece, pi) => {
          if (piece === "\n") return <br key={pi} className="hidden lg:inline" />;
          if (typeof piece === "string") {
            return piece.split(" ").map((word, wi) => {
              const i = w++;
              return (
                <span key={`${pi}-${wi}`} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                  <motion.span className="inline-block" variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 1, ease, delay: i * 0.04 } } }}>
                    {word}&nbsp;
                  </motion.span>
                </span>
              );
            });
          }
          const pop = { hidden: { scale: 0, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { duration: 0.9, ease, delay: 0.2 + w * 0.04 } } };
          if ("icon" in piece) {
            return (
              <motion.span
                key={pi}
                aria-hidden
                className="mx-[0.12em] inline-grid h-[0.82em] w-[1.7em] translate-y-[0.1em] place-items-center rounded-full bg-[#DDF1ED] align-baseline text-cobalt"
                variants={pop}
              >
                <PulseIcon />
              </motion.span>
            );
          }
          return (
            <motion.span
              key={pi}
              aria-hidden
              className="mx-[0.12em] inline-block h-[0.82em] w-[1.7em] translate-y-[0.1em] overflow-hidden rounded-full align-baseline"
              variants={pop}
            >
              <img src={piece.img} alt="" className="h-full w-full object-cover" loading="lazy" />
            </motion.span>
          );
        })}
      </motion.p>

      <div className="mt-16 grid gap-3 md:mt-24 md:grid-cols-3 md:gap-4">
        {CARDS.map((c, i) => (
          <motion.article
            key={c.title}
            className="group flex flex-col items-center overflow-hidden rounded-[28px] bg-white px-6 pt-10 text-center md:px-8"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inViewOnce}
            transition={{ duration: 1.1, ease, delay: i * 0.12 }}
          >
            <h3 className="display text-[clamp(1.8rem,2.5vw,2.4rem)] leading-[1.05] text-navy">{c.title}</h3>
            <div className="relative mt-6 h-[340px] w-full md:h-[380px]">
              <CardVisual kind={c.visual} />
              <motion.span
                className="absolute bottom-[16%] left-[6%] z-10 flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3.5 py-2 text-[12.5px] font-medium text-navy shadow-[0_14px_30px_-14px_rgba(13,42,71,0.45)] backdrop-blur-xl"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inViewOnce}
                transition={{ duration: 0.8, ease, delay: 0.5 + i * 0.12 }}
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-lime text-white">
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="m2.5 6.2 2.3 2.3 4.7-5" />
                  </svg>
                </span>
                {c.badge}
              </motion.span>
            </div>
            <p className="relative max-w-[19rem] bg-white pb-10 pt-6 text-[15px] leading-relaxed text-ink/65">{c.line}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

/** A heartbeat line that keeps tracing itself across a faint copy of the same line. */
function PulseIcon() {
  return (
    <svg viewBox="0 0 40 24" className="h-[62%] w-[62%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 13h8l3-7 5 13 4-9 2.5 3H39" opacity="0.2" />
      <motion.path
        d="M1 13h8l3-7 5 13 4-9 2.5 3H39"
        initial={{ pathLength: 0, pathOffset: 0 }}
        animate={{ pathLength: [0, 0.55, 0], pathOffset: [0, 0.2, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Card visuals: transparent cut-outs (scripts/compose-images.py) standing on the card floor, fading into white. */
const VISUALS = {
  phone: { src: "/images/cutouts/phone.webp", cls: "h-[100%]" },
  person: { src: "/images/cutouts/doctor.webp", cls: "h-[100%]" },
  vial: { src: "/images/cutouts/box-stool.webp", cls: "h-[96%]" },
} as const;

function CardVisual({ kind }: { kind: keyof typeof VISUALS }) {
  const v = VISUALS[kind];
  return (
    <img
      src={v.src}
      alt=""
      loading="lazy"
      draggable={false}
      className={`absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 select-none transition-transform duration-[1400ms] ease-expo group-hover:-translate-y-1.5 ${v.cls}`}
      style={{
        WebkitMaskImage: "linear-gradient(to bottom, #000 68%, transparent), linear-gradient(to right, transparent, #000 9%, #000 91%, transparent)",
        WebkitMaskComposite: "source-in",
        maskImage: "linear-gradient(to bottom, #000 68%, transparent), linear-gradient(to right, transparent, #000 9%, #000 91%, transparent)",
        maskComposite: "intersect",
      }}
    />
  );
}
