import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { categories, links, productPath, type Category, type Product } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { ProductArt } from "./Artwork";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow, FdaShort, InfoTip, Price, StatusTag } from "./ui";

/**
 * Every care area shows its treatments as the same product cards, so adding one is a single entry in data/content.ts:
 * up to three fill the row, more turn it into a slider. Hormone Therapy has its own header; the rest use V1.
 */

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function CategorySection({ id }: { id: string }) {
  const category = categories.find((c) => c.id === id)!;
  const navigate = useNavigate();
  // Details opens the product's own page (src/pages/ProductPage.tsx).
  const onDetails = useCallback((p: Product) => navigate(productPath(p.slug)), [navigate]);
  const products = [...category.products].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const props = { category, products, onDetails };

  let section: ReactNode;
  if (id === "hormone-therapy") section = <SectionHRT {...props} />;
  else section = <SectionV1 {...props} />;

  return section;
}

type SectionProps = { category: Category; products: Product[]; onDetails: (p: Product) => void };


/** Treatment sections open with the eyebrow and heading only: no summary, no button. */
function SectionHeading({ category, center = false, nowrap = !center }: { category: Category; center?: boolean; nowrap?: boolean }) {
  return (
    <div className={`${center ? "mx-auto max-w-5xl text-center" : ""} [text-shadow:0_2px_28px_rgba(0,0,0,0.45)]`}>
      <FadeUp>
        <Eyebrow onDark>{category.name}</Eyebrow>
      </FadeUp>
      <h2
        id={`${category.id}-title`}
        className={`display mt-6 text-[8.6vw] sm:text-[clamp(2.4rem,4.4vw,4.5rem)] ${nowrap ? "lg:whitespace-nowrap" : ""}`}
      >
        <SplitReveal text={category.heading} stagger={0.06} />
      </h2>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* V1: eyebrow and heading, then a slider of fixed-width cards          */
/* ------------------------------------------------------------------ */

function SectionV1({ category, products, onDetails }: SectionProps) {
  return (
    <motion.section
      id={category.id}
      aria-labelledby={`${category.id}-title`}
      data-tone="dark"
      className="relative isolate overflow-hidden bg-night pb-24 pt-28 text-cloud md:pb-32 md:pt-36"
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
    >
      <SectionBackdrop category={category} />
      {category.id === "peptides" && <DnaStrand />}

      <div className="px-site">
        <SectionHeading category={category} />
      </div>

      <ProductSlider
        category={category}
        products={products}
        onDetails={onDetails}
        className={category.id === "peptides" ? "mt-[24rem] md:mt-56" : undefined}
      />

      {/* HRT: after the cards, a centred closing line and the Order Labs button (brief: Order Labs in the HRT section) */}
      {products.length > 1 && (category.note || category.secondary) && (
        <div className="px-site">
          <FadeUp className="mx-auto mt-20 flex max-w-3xl flex-col items-center text-center md:mt-28">
            {category.note && (
              <p className="text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.25] tracking-[-0.03em] text-cloud/90">
                {category.note} You can order labs online whenever you're ready.
              </p>
            )}
            {category.secondary && (
              <Button className="mt-8" variant="light" href={category.secondary.href}>
                {category.secondary.label}
              </Button>
            )}
          </FadeUp>
        </div>
      )}
    </motion.section>
  );
}

function ProductSlider({ category, products, onDetails, className = "mt-52 md:mt-56" }: SectionProps & { className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ overflow: false, atStart: true, atEnd: false, progress: 0 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({ overflow: max > 4, atStart: el.scrollLeft <= 4, atEnd: el.scrollLeft >= max - 4, progress: max > 0 ? el.scrollLeft / max : 0 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("article");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 360) + 16), behavior: "smooth" });
  };

  return (
    <div className={className}>
      <div className="mb-5 flex items-center justify-between px-site">
        <p className="text-[14.5px] font-medium text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.75)]">
          {products.length} {products.length === 1 ? "treatment" : "treatments"} <span className="text-white/60">·</span> prescribed only when clinically appropriate
        </p>
        {state.overflow && (
          <div className="flex gap-2">
            {([-1, 1] as const).map((d) => (
              <button
                key={d}
                onClick={() => step(d)}
                disabled={d === -1 ? state.atStart : state.atEnd}
                aria-label={d === -1 ? "Previous treatments" : "Next treatments"}
                className="grid h-11 w-11 place-items-center rounded-full border border-cloud/25 transition-all duration-500 ease-expo hover:border-lime hover:bg-lime hover:text-navy disabled:pointer-events-none disabled:opacity-30"
              >
                <Arrow direction={d === -1 ? "left" : "right"} className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        ref={track}
        onScroll={measure}
        className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--gutter)] pb-2 pl-[var(--gutter)] pr-[calc(var(--gutter)-1rem)] ${
          // Three cards or fewer fill the row on desktop; longer lists stay a fixed-width slider, as in the template.
          products.length > 3 ? "" : "min-[1060px]:[&>article]:w-0 min-[1060px]:[&>article]:flex-1"
        } ${products.length === 1 ? "min-[1060px]:[&>article:nth-child(2)]:flex-[2]" : ""}`}
      >
        {products.map((p, i) => (
          <ProductCard key={p.slug} product={p} category={category} index={i} onDetails={() => onDetails(p)} />
        ))}
        {/* Fewer than three treatments: a guide card in the same style fills the row */}
        {products.length === 1 && <LabCard category={category} index={1} />}
        {products.length === 2 && <GuideCard category={category} products={products} index={products.length} />}
        {/* keeps the gutter after the last card on the phone slider */}
        <span aria-hidden className="w-px shrink-0" />
      </div>

      {state.overflow && (
        <div className="mt-8 px-site">
          <span className="block h-px bg-cloud/15">
            <span className="block h-full origin-left bg-lime transition-transform duration-300" style={{ transform: `scaleX(${Math.max(0.08, state.progress)})` }} />
          </span>
        </div>
      )}
    </div>
  );
}

const CARD =
  "group relative flex w-[320px] shrink-0 snap-start flex-col tpl-card overflow-hidden rounded-[26px] p-5 md:w-[390px] md:p-6";
const cardIn = (index: number) => ({
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 1.2, ease, delay: 0.3 + Math.min(index, 4) * 0.1 } },
});

/**
 * Fills the row when a care area has fewer than three treatments. Same glass card, but it helps people choose:
 * both options side by side, one intake for all of them, and the provider makes the call.
 */
function GuideCard({ category, products, index }: { category: Category; products: Product[]; index: number }) {
  return (
    <motion.article className={CARD} variants={cardIn(index)}>
      <div className="relative z-20 flex items-center justify-between gap-2">
        <span className="rounded-full border border-cloud/25 bg-cloud/10 px-3 py-1 text-[12.5px] font-medium text-cloud">Not sure yet?</span>
        <span className="text-[12.5px] text-cloud/60">One intake</span>
      </div>

      <div
        className="relative my-3 flex h-[240px] flex-col justify-center gap-2.5 rounded-[20px] px-2 md:h-[280px] md:px-4"
        style={{ background: "none" }}
      >
        {products.map((p) => (
          <div key={p.slug} className="flex items-center gap-3 rounded-[16px] border border-cloud/15 bg-white/10 p-2.5 pr-4 backdrop-blur-md">
            <span className="grid h-14 w-12 shrink-0 place-items-center">
              <ProductArt product={p} className="h-full w-full" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] leading-tight tracking-[-0.01em]">{p.name}</span>
              <span className="block truncate text-[12.5px] text-cloud/60">{p.kind}</span>
            </span>
          </div>
        ))}
        <div className="mx-auto mt-1 flex items-center gap-2 rounded-full bg-cloud px-3.5 py-1.5 text-[12.5px] font-medium text-navy">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-lime text-navy">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="m2.5 6.2 2.3 2.3 4.7-5" />
            </svg>
          </span>
          Your provider decides
        </div>
      </div>

      <div className="relative">
        <h3 className="text-[23px] leading-tight tracking-[-0.03em]">Not sure which fits?</h3>
        <p className="mt-1 text-[14.5px] text-cloud/70">
          Answer a few questions once. A licensed provider reviews your history and decides whether either option is appropriate.
        </p>
      </div>

      <div className="relative mt-auto grid grid-cols-[minmax(0,1fr)_auto] gap-2 pt-6">
        <Button href={category.intakeUrl} variant="lime" size="sm" arrow={false} className="w-full justify-center !px-3 !tracking-[0.04em] whitespace-nowrap">
          Start my intake
        </Button>
        <a
          href="/faq"
          className="grid h-10 w-full place-items-center whitespace-nowrap rounded-full border border-cloud/30 px-3 font-label text-[12px] font-medium uppercase tracking-[0.04em] transition-colors duration-500 hover:border-cloud hover:bg-cloud hover:text-navy"
        >
          Read the FAQ
        </a>
      </div>
      <div className="relative mt-3 min-h-[18px]">
        <p className="text-[12.5px] text-cloud/55">Completing an intake does not guarantee treatment.</p>
      </div>
    </motion.article>
  );
}

/**
 * Fills the row when a care area has one treatment that depends on lab work (Testosterone). Same glass card, two columns
 * wide on desktop: the order of care, with lab testing first, and the Order Labs button.
 */
const LAB_STEPS = [
  ["Order your labs", "Order your lab work online whenever you're ready."],
  ["Complete your intake", "Share your health history, medications and what you'd like help with."],
  ["Provider review", "A licensed provider reads your results and history, then decides what is clinically appropriate."],
];

function LabCard({ category, index }: { category: Category; index: number }) {
  return (
    <motion.article className={`${CARD} md:w-[560px]`} variants={cardIn(index)}>
      <span className="w-fit rounded-full border border-cloud/25 bg-cloud/10 px-3 py-1 text-[12.5px] font-medium text-cloud">Labs come first</span>
      <ol className="my-6 grid flex-1 content-center gap-2.5">
        {LAB_STEPS.map(([title, body], i) => (
          <li key={title} className="flex items-start gap-4 rounded-[16px] border border-cloud/15 bg-white/10 p-4 md:p-5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cloud text-[14px] font-medium text-navy">{i + 1}</span>
            <span>
              <span className="block text-[17px] leading-tight tracking-[-0.02em]">{title}</span>
              <span className="mt-1 block text-[14px] leading-snug text-cloud/75">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-[14.5px] leading-relaxed text-cloud/85">{category.note}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Button href={links.labOrder} variant="light" size="sm" arrow={false}>
          Order Labs
        </Button>
      </div>
      <p className="mt-3 min-h-[18px] text-[12.5px] text-cloud/55">Completing an intake does not guarantee treatment.</p>
    </motion.article>
  );
}

/** Product card: clear smoked glass with a soft white light behind the product, so the section's photo shows through. */
function ProductCard({ product, category, index, onDetails }: { product: Product; category: Category; index: number; onDetails: () => void }) {
  return (
    <motion.article
      className={CARD}
      variants={cardIn(index)}
    >
      {/* Tag top left, safety info top right (full Not FDA-approved statement on hover or tap) */}
      <div className="relative z-20 flex items-center justify-between gap-2">
        <StatusTag product={product} />
        <span className="flex min-w-0 items-center gap-2.5">
          {product.form && <span className="line-clamp-2 text-right text-[12.5px] leading-tight text-cloud/70">{product.form}</span>}
          <InfoTip product={product} />
        </span>
      </div>

      <button
        onClick={onDetails}
        className="relative my-3 block h-[240px] rounded-[20px] md:h-[280px]"
        style={{ background: "radial-gradient(50% 50% at 50% 52%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.17) 25%, rgba(255,255,255,0.08) 52%, rgba(255,255,255,0.02) 78%, rgba(255,255,255,0) 100%)" }}
        aria-label={`Details for ${product.name}`}
      >
        <ProductArt product={product} className="h-full w-full transition-transform duration-[1200ms] ease-expo group-hover:-translate-y-2 group-hover:scale-[1.04]" />
      </button>

      <div className="relative">
        <h3 className="text-[23px] leading-tight tracking-[-0.03em]">{product.name}</h3>
        <p className="mt-1 text-[14.5px] text-cloud/70">
          {product.kind}
        </p>
        <Price product={product} className="mt-3" />
      </div>

      <div className="relative mt-auto grid grid-cols-[minmax(0,1fr)_auto] gap-2 pt-6">
        <Button href={category.intakeUrl} variant="lime" size="sm" arrow={false} className="w-full justify-center !px-3 !tracking-[0.04em] whitespace-nowrap">
          Start treatment
        </Button>
        <DetailsButton onClick={onDetails} />
      </div>
      {/* Short note under the buttons; reserves its line so buttons align across cards */}
      <div className="relative mt-3 min-h-[18px]">
        <FdaShort product={product} />
      </div>
    </motion.article>
  );
}

function DetailsButton({ onClick, className = "w-full" }: { onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`h-10 ${className} whitespace-nowrap rounded-full border border-cloud/30 px-3 font-label text-[12px] font-medium uppercase tracking-[0.04em] transition-colors duration-500 hover:border-cloud hover:bg-cloud hover:text-navy`}
    >
      Learn more
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* HRT: gradient section, person cut-out inside an animated lab arc,    */
/* the treatment slider, then a centred closing line                    */
/* ------------------------------------------------------------------ */

// Cut from our own studio portrait by scripts/cut-people.py.
const HRT_PERSON = "/images/people/person-hormones.webp";

function SectionHRT({ category, products, onDetails }: SectionProps) {
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end end"] });
  const arc = useTransform(scrollYProgress, [0.1, 0.85], [0, 1]);
  const personY = useTransform(scrollYProgress, [0, 1], ["6%", "0%"]);

  return (
    <motion.section
      id={category.id}
      aria-labelledby={`${category.id}-title`}
      className="relative isolate overflow-hidden pb-24 pt-28 text-cloud md:pb-32 md:pt-36"
      style={{ background: "linear-gradient(180deg, #1D1814 0%, #2A231C 35%, #3B3126 68%, #54452F 100%)" }}
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
    >
      <div className="relative z-10 px-site">
        <SectionHeading category={category} center />
      </div>

      {/* Stage: the person rises right under the heading, inside a large arc */}
      <div ref={stage} className="relative mx-auto -mt-6 h-[min(120vw,780px)] max-w-[1120px] px-site md:-mt-20">
        <svg viewBox="0 0 1000 560" className="absolute inset-x-0 bottom-0 mx-auto w-[min(100%,1080px)] overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="hrt-disc" cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor="#F3DFA8" stopOpacity="0.34" />
              <stop offset="0.7" stopColor="#F3DFA8" stopOpacity="0.2" />
              <stop offset="1" stopColor="#F3DFA8" stopOpacity="0.12" />
            </radialGradient>
            <path id="hrt-arc-label" d="M676 165A432 432 0 0 1 928 500" />
          </defs>
          {/* faint rings radiating from the arc */}
          {[470, 560, 660, 770, 890, 1020].map((r, i) => (
              <motion.circle
                key={r}
                cx="500"
                cy="560"
                r={r}
                fill="none"
                stroke="#F3DFA8"
                strokeWidth="1.2"
                initial={{ opacity: 0 }}
                animate={reduce ? { opacity: 0.16 - i * 0.02 } : { opacity: [0.2 - i * 0.025, 0.07, 0.2 - i * 0.025] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
              />
            ))}
          {/* soft disc behind the person */}
          <circle cx="500" cy="560" r="292" fill="url(#hrt-disc)" />
          {/* thin full arc */}
          <path d="M100 560A400 400 0 0 1 900 560" fill="none" stroke="#F6F2EB" strokeOpacity="0.55" strokeWidth="2" />
          {/* bold highlighted stretch on the upper right, drawn as you scroll */}
          <motion.path
            d="M650 189A400 400 0 0 1 860 385"
            fill="none"
            stroke="#F6F2EB"
            strokeWidth="11"
            strokeLinecap="round"
            style={{ pathLength: reduce ? 1 : arc, filter: "drop-shadow(0 0 12px rgba(243,223,168,0.7))" }}
          />
          <text fontFamily="Inter, sans-serif" fontSize="31" letterSpacing="0.2" fill="#F6F2EB">
            <textPath href="#hrt-arc-label" startOffset="2%">
              Guided by your labs
            </textPath>
          </text>
        </svg>

        <motion.img
          src={HRT_PERSON}
          alt=""
          loading="lazy"
          className="absolute bottom-0 left-1/2 h-[70%] w-auto max-w-none select-none sm:h-[89%]"
          style={{
            x: "-53%",
            y: reduce ? 0 : personY,
            WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 92%), linear-gradient(to right, transparent, #000 24%)",
            WebkitMaskComposite: "source-in",
            maskImage: "linear-gradient(to bottom, #000 62%, transparent 92%), linear-gradient(to right, transparent, #000 24%)",
            maskComposite: "intersect",
          }}
          draggable={false}
        />

        {/* floating notes around the person */}
        <FloatChip className="left-[4%] top-[44%] md:left-[9%]" delay={0.9}>
          Provider evaluation
        </FloatChip>
        <FloatChip className="right-[3%] top-[16%] md:right-[6%]" delay={1.1} lime>
          Labs, where appropriate
        </FloatChip>

        <a
          href={category.intakeUrl}
          target="_blank"
          rel="noopener"
          className="group absolute bottom-[25%] left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-cloud/30 bg-cloud/15 px-5 py-3 text-[15px] font-medium text-cloud shadow-[0_14px_30px_-10px_rgba(29,24,20,0.5)] backdrop-blur-md transition-colors duration-500 hover:bg-cloud hover:text-navy sm:bottom-[24%]"
        >
          Is hormone therapy right for me?
          <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
        </a>
      </div>

      {/* Cards rise over the bottom of the stage. */}
      <ProductSlider category={category} products={products} onDetails={onDetails} className="relative z-10 -mt-[26%] sm:-mt-56" />

      {/* Closing line, centred, with one button. The gutter sits outside the width cap: on wide screens
          the gutter grows, and inside the cap it squeezed the line into a narrow column. */}
      <div className="px-site">
      <FadeUp className="mx-auto mt-20 max-w-3xl text-center md:mt-28">
        <p className="text-[clamp(1.45rem,2.3vw,2.1rem)] leading-[1.25] tracking-[-0.03em] text-cloud/90">
          {category.note} Order your labs online, before or during your intake.
        </p>
        {category.secondary && (
          <Button className="mt-8" variant="light" href={category.secondary.href}>
            {category.secondary.label}
          </Button>
        )}
      </FadeUp>
      </div>
    </motion.section>
  );
}

function FloatChip({ children, className, delay, lime = false }: { children: ReactNode; className: string; delay: number; lime?: boolean }) {
  return (
    <motion.span
      className={`absolute z-10 hidden items-center gap-2 rounded-full border border-cloud/20 bg-navy/50 px-4 py-2.5 text-[14px] backdrop-blur-md sm:inline-flex ${className}`}
      variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease, delay } } }}
    >
      <motion.span
        className="inline-flex items-center gap-2"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay }}
      >
        <span className={`h-2 w-2 rounded-full ${lime ? "bg-lime" : "bg-sky"}`} />
        {children}
      </motion.span>
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

/**
 * One backdrop for every dark treatment section, so they all read the same: the photo or film covers the top of the
 * section with a slow parallax under neutral scrims, then melts into a blurred copy of itself that runs behind the cards.
 * That copy is what gives the glass cards something real to blur.
 */
function SectionBackdrop({ category }: { category: Category }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <>
    <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
      <img src={category.still} alt="" loading="lazy" className="h-full w-full scale-125 object-cover blur-[56px] saturate-[1.1]" style={{ objectPosition: category.focus }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/25 to-black/45" />
    </div>
    <div
      ref={ref}
      aria-hidden
      // Phones: the photo starts below the heading and fades in, so words never sit on a face.
      className={`absolute inset-x-0 ${category.id === "peptides" ? "top-[330px]" : "top-[120px]"} -z-10 h-[74svh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_66%,transparent)] md:top-0 md:h-[96svh] md:[mask-image:linear-gradient(to_bottom,#000_68%,transparent)]`}
    >
      <motion.div className="absolute inset-[-8%_0]" style={reduce ? undefined : { y }}>
        <motion.div className="h-full w-full" variants={{ hidden: { scale: 1.1 }, show: { scale: 1, transition: { duration: 2.4, ease } } }}>
          <BackgroundMedia category={category} />
        </motion.div>
      </motion.div>
      {/* Scrims only where text sits, so the photo keeps its colour: a soft pool behind the heading (top left),
          a light lift at the very top for the header bar, and a fade toward the cards. Phones get a gentle even wash. */}
      <div className="absolute inset-0 bg-black/25 md:hidden" />
      <div className="absolute inset-0 hidden bg-[radial-gradient(58%_50%_at_10%_16%,rgba(0,0,0,0.5),rgba(0,0,0,0.18)_55%,rgba(0,0,0,0)_80%)] md:block" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-black/40 via-black/10 via-35% to-transparent to-60% md:block" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent via-40% to-transparent" />
    </div>
    </>
  );
}

/**
 * The DNA strand from the first preview, in brown and gold. Decoration only, no claims: it turns slowly in the dark part of
 * the photo, between the heading and the treatment cards, and fades out before it reaches the couple. Phones: it sits above them.
 */
function DnaStrand() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-[-6%] top-[205px] -z-10 aspect-video w-[112%] mix-blend-screen [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)] md:left-[2%] md:top-[205px] md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_66%,transparent_94%)]"
    >
      <LoopVideo src="/videos/sections/dna.mp4" poster="/images/stock/dna-poster.webp" className="h-full w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_62%,transparent_80%)]" />
    </div>
  );
}

/** A silent decorative loop that plays only while it is on screen, and stays a still for people who prefer less motion. */
function LoopVideo({ src, poster, className }: { src: string; poster: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);
  if (reduce) return <img src={poster} alt="" className={className} loading="lazy" />;
  return <video ref={ref} src={src} poster={poster} className={className} muted loop playsInline preload="none" />;
}

/** Plays the category's loop only while the section is on screen, to keep the page light. */
function BackgroundMedia({ category }: { category: Category }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  // Phones crop these wide photos hard, so an area can set its own focal point there.
  const position = { "--pos": category.focus ?? "50% 50%", "--pos-phone": category.focusPhone ?? category.focus ?? "50% 50%" } as CSSProperties;
  // Skincare's film moves in close: on desktop it stands further right and fades in, so the heading never crosses her eyes.
  const aside = category.id === "skincare" ? " md:translate-x-[22%] md:[mask-image:linear-gradient(to_right,transparent,#000_24%)]" : "";
  const cls = `h-full w-full object-cover [object-position:var(--pos-phone)] md:[object-position:var(--pos)]${aside}`;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  if (!category.video || reduce)
    return <img src={category.still} alt="" className={cls} style={position} loading="lazy" />;

  return (
    <video
      ref={ref}
      className={cls}
      style={position}
      src={category.video}
      poster={category.still}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}


