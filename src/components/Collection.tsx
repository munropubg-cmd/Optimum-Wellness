import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { categories, links, productFacts, productPath, type Category, type Product } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { ProductArt } from "./Artwork";
import { SkincareSection } from "./Skincare";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow, FdaShort, InfoTip, Price, StatusTag } from "./ui";

/**
 * Weight Management uses the V2 layout (left title, image that fades into the section, feature cards).
 * Skincare has its own light two-column section (Skincare.tsx). Every other care area uses V1 (heading, then a slider of cards).
 */
const V2_SECTIONS: string[] = [];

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
  if (id === "skincare") section = <SkincareSection {...props} />;
  else if (V2_SECTIONS.includes(id)) section = <SectionV2 {...props} />;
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
          products.length > 3 ? "min-[1060px]:[&>article]:w-[calc((100vw-2*var(--gutter)-2rem)/3.2)]" : "min-[1060px]:grid min-[1060px]:grid-cols-3 min-[1060px]:overflow-visible min-[1060px]:px-[var(--gutter)]"
        }`}
      >
        {products.map((p, i) => (
          <ProductCard key={p.slug} product={p} category={category} index={i} onDetails={() => onDetails(p)} />
        ))}
        {/* Fewer than three treatments: a guide card in the same style fills the row */}
        {products.length === 1 && <LabCard category={category} index={1} />}
        {products.length === 2 && <GuideCard category={category} products={products} index={products.length} />}
        {/* keeps the gutter after the last card on the phone slider */}
        <span aria-hidden className={`w-px shrink-0 ${products.length > 3 ? "min-[1060px]:[&>article]:w-[calc((100vw-2*var(--gutter)-2rem)/3.2)]" : "min-[1060px]:hidden"}`} />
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
  "group relative flex w-[320px] shrink-0 snap-start flex-col glass-card overflow-hidden rounded-[26px] p-5 md:w-[390px] md:p-6 min-[1060px]:w-auto";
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
    <motion.article className={`${CARD} min-[1060px]:col-span-2`} variants={cardIn(index)}>
      <span className="w-fit rounded-full border border-cloud/25 bg-cloud/10 px-3 py-1 text-[12.5px] font-medium text-cloud">Labs come first</span>
      <ol className="my-6 grid flex-1 content-center gap-2.5 min-[1060px]:my-3">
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
        <InfoTip product={product} />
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
          {productFacts(product)}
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
/* V2: left-aligned title over an image that fades into the section,        */
/* then large feature cards                                             */
/* ------------------------------------------------------------------ */

function SectionV2({ category, products, onDetails }: SectionProps) {
  return (
    <motion.section
      id={category.id}
      aria-labelledby={`${category.id}-title`}
      data-tone="dark"
      className="relative isolate overflow-clip bg-night pb-24 pt-28 text-cloud md:pb-32 md:pt-36"
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
    >
      <SectionBackdrop category={category} />

      {/* Eyebrow and heading sit on the left, lined up with the cards below. */}
      <div className="px-site">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-[44rem]">
            <SectionHeading category={category} nowrap={false} />
          </div>
        </div>
      </div>

      <div className="px-site">
        <div className="mx-auto mt-28 max-w-[1280px] md:mt-60">
          <WeightGrid category={category} products={products} onDetails={onDetails} />
          <p className="mx-auto mt-8 max-w-2xl text-center text-[13px] leading-relaxed text-cloud/60">
            Completing an intake does not guarantee treatment. Prescriptions are issued only when a licensed provider determines they are clinically
            appropriate. Individual results vary.
          </p>
        </div>
      </div>
    </motion.section>
  );
}

/** Shared card shell for V2: deep tinted glass with a soft cobalt light. */
function FeatureCard({ children, className = "", index = 0, style }: { children: ReactNode; className?: string; index?: number; style?: CSSProperties }) {
  return (
    <motion.div
      className={`relative overflow-hidden rounded-[28px] border border-cloud/10 backdrop-blur-xl ${className}`}
      style={{ background: "linear-gradient(180deg, rgba(154,115,51,0.42) 0%, rgba(29,24,20,0.72) 100%)", ...style }}
      variants={{ hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0, transition: { duration: 1.2, ease, delay: 0.25 + index * 0.12 } } }}
    >
      {children}
    </motion.div>
  );
}

const GLOW = "radial-gradient(50% 50% at 50% 70%, rgba(235,203,130,0.55), rgba(235,203,130,0))";

/**
 * Weight V2. Top: the two products either side of one large vial. The active product is bright, the other
 * fades back (they swap every few seconds, or on hover), and the vial in the middle follows it.
 * Below: two informative cards.
 */
function WeightGrid({ category, products, onDetails }: SectionProps) {
  const reduce = useReducedMotion();
  const useVideo = !reduce && canPlayAlphaWebm();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    // Still-image fallback: swap the vial on desktop, where both products sit either side of it.
    // With the video, the label that faces forward sets the highlight instead (see RotatingVial).
    if (useVideo || paused || products.length < 2 || !window.matchMedia("(min-width: 768px)").matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % products.length), 4500);
    return () => clearInterval(t);
  }, [useVideo, paused, products.length]);

  const side = (p: Product, i: number) => (
    <div
      key={p.slug}
      onMouseEnter={() => {
        if (useVideo) return;
        setActive(i);
        setPaused(true);
      }}
      onMouseLeave={() => setPaused(false)}
      className={`relative z-10 px-7 py-10 text-center transition-opacity duration-700 md:px-10 md:py-14 ${active === i ? "" : "md:opacity-40"} ${
        i === 0 ? "-mt-14 pt-0 md:order-1 md:mt-0 md:pt-14" : "md:order-3"
      }`}
    >
      <div className="flex items-center justify-center gap-2">
        <StatusTag product={p} />
        <InfoTip product={p} />
      </div>
      <h3 className="mt-3 text-[clamp(1.8rem,2.5vw,2.5rem)] leading-[1.02] tracking-[-0.045em]">
        {p.name.split(" ").slice(0, 1).join(" ")}
        <br />
        {p.name.split(" ").slice(1).join(" ")}
      </h3>
      <p className="mx-auto mt-3 max-w-[16rem] text-[15px] leading-relaxed text-cloud/75">{p.kind}</p>
      <Price product={p} className="mt-3" />
      <div className="mx-auto mt-6 flex max-w-[22rem] flex-wrap justify-center gap-2">
        <Button href={category.intakeUrl} variant="lime" size="sm" arrow={false} className="justify-center">
          Start treatment
        </Button>
        <DetailsButton onClick={() => onDetails(p)} className="w-auto" />
      </div>
      <FdaShort product={p} className="mt-3" />
    </div>
  );

  return (
    <div className="grid gap-3">
      <FeatureCard className="grid md:min-h-[540px] md:grid-cols-[1fr_minmax(280px,400px)_1fr] md:items-center">
          {side(products[0], 0)}

          {/* One vial, sitting low; its base fades out instead of being cut off by the card edge. On phones the text rises into the fade. */}
          <div className="relative order-first h-[340px] self-stretch overflow-hidden [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] md:order-2 md:h-auto md:[mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)]">
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4" style={{ background: GLOW }} />
            {useVideo ? (
              <RotatingVial onFacing={setActive} label={products.map((p) => p.name).join(" and ")} />
            ) : (
            <AnimatePresence initial={false}>
              <motion.div
                key={products[active].slug}
                className="absolute bottom-[-10%] left-0 h-full w-full md:bottom-[-32%] md:left-[-25%] md:h-[118%] md:w-[150%]"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.9, ease }}
              >
                <ProductArt product={products[active]} className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]" />
              </motion.div>
            </AnimatePresence>
            )}
          </div>

          {products[1] && side(products[1], 1)}
      </FeatureCard>

      <div className="grid gap-3 md:grid-cols-2">
        <ReviewCard index={1} />
        <SupportCard index={2} intakeUrl={category.intakeUrl} />
      </div>
    </div>
  );
}

/** Safari can't play VP9 with transparency (it would show a solid background), so it gets the still vial. */
function canPlayAlphaWebm() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/.test(ua);
  return !safari && document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
}

const VIAL_VIDEO = "/videos/vial-weight.webm";
const VIAL_POSTER = "/images/products/vial-weight-poster.webp";
// The vial turns once every 7.9 s: Semaglutide faces forward at the start and end, Tirzepatide in the middle.
const TIRZEPATIDE_FACING: [number, number] = [2.6, 6.2];

/** The rotating Semaglutide / Tirzepatide vial (transparent WebM). Plays only while on screen. */
function RotatingVial({ onFacing, label }: { onFacing: (i: number) => void; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.1 });
    io.observe(v);
    const onTime = () => onFacing(v.currentTime >= TIRZEPATIDE_FACING[0] && v.currentTime < TIRZEPATIDE_FACING[1] ? 1 : 0);
    v.addEventListener("timeupdate", onTime);
    return () => {
      io.disconnect();
      v.removeEventListener("timeupdate", onTime);
    };
  }, [onFacing]);
  return (
    <video
      ref={ref}
      src={VIAL_VIDEO}
      poster={VIAL_POSTER}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={`${label} vial, rotating`}
      className="absolute bottom-[-10%] left-1/2 h-full max-w-none -translate-x-1/2 drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)] md:bottom-[-34%] md:h-[124%]"
    />
  );
}

// Portrait for the "Reviewed by a licensed provider" card. Drop the final transparent PNG/WebP here;
// until it exists the HRT cut-out is shown instead.
const WEIGHT_PORTRAIT = "/images/people/weight-portrait.webp";
const PORTRAIT_FALLBACK = "/images/people/hrt-person.webp";

/** Informative card, after the hers "Biological Age" card: headline, framed panel with a cut-out portrait, headline. */
function ReviewCard({ index }: { index: number }) {
  const rows = [
    { label: "Intake shared", state: "done" },
    { label: "Provider reviewing", state: "live" },
    { label: "Next steps, if appropriate", state: "next" },
  ];
  return (
    <FeatureCard index={index} className="flex min-h-[660px] flex-col items-center px-7 pb-8 pt-10 text-center md:px-10">
      <h3 className="text-[clamp(1.9rem,2.8vw,2.7rem)] leading-none tracking-[-0.045em]">Your story, read</h3>

      <div
        className="relative mt-5 h-[400px] w-[min(100%,300px)] overflow-hidden rounded-[24px] border border-cloud/15"
        style={{ background: "linear-gradient(180deg, rgba(243,223,168,0.22) 0%, rgba(46,50,44,0.85) 70%)" }}
      >
        <div className="relative z-10 px-5 pt-5 text-left">
          <p className="text-center text-[12.5px] text-cloud/70">Your intake</p>
          <ul className="mx-auto mt-3 w-fit space-y-2">
            {rows.map((r, i) => (
              <motion.li
                key={r.label}
                className="flex items-center gap-3 text-[14.5px]"
                variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0, transition: { duration: 0.8, ease, delay: 0.8 + i * 0.15 } } }}
              >
                <span
                  className={`relative grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                    r.state === "done" ? "bg-lime text-navy" : r.state === "live" ? "border border-sky" : "border border-cloud/25"
                  }`}
                >
                  {r.state === "done" && (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                      <path d="m2.5 6.2 2.3 2.3 4.7-5" />
                    </svg>
                  )}
                  {r.state === "live" && (
                    <>
                      <span className="h-2 w-2 rounded-full bg-sky" />
                      <motion.span
                        className="absolute inset-0 rounded-full border border-sky"
                        animate={{ scale: [1, 1.8], opacity: [0.8, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                      />
                    </>
                  )}
                </span>
                <span className={r.state === "next" ? "text-cloud/50" : ""}>{r.label}</span>
              </motion.li>
            ))}
          </ul>
        </div>
        <motion.img
          src={WEIGHT_PORTRAIT}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(PORTRAIT_FALLBACK)) img.src = PORTRAIT_FALLBACK;
          }}
          alt=""
          loading="lazy"
          className="absolute bottom-0 left-1/2 h-[64%] w-auto max-w-none select-none"
          style={{ x: "-50%" }}
          variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 1.4, ease, delay: 0.5 } } }}
          draggable={false}
        />
      </div>

      <p className="relative z-10 -mt-8 text-[clamp(2.3rem,3.6vw,3.4rem)] leading-none tracking-[-0.05em] [text-shadow:0_10px_30px_rgba(29,24,20,0.7)]">
        by a <em className="font-serif text-[1em] tracking-[-0.02em]">provider.</em>
      </p>

      <div className="mt-auto flex w-full flex-col items-center gap-4 pt-8 sm:flex-row sm:justify-between sm:text-left">
        <p className="max-w-[17rem] text-[15px] leading-snug text-cloud/80">A licensed provider reviews every intake personally, before anything is prescribed.</p>
        <Button href="/#how-it-works" variant="outline-light" size="sm">
          How it works
        </Button>
      </div>
    </FeatureCard>
  );
}

/** Informative card, after the hims screening card: a glowing figure with an orbit ring and a floating note. */
function SupportCard({ index, intakeUrl }: { index: number; intakeUrl: string }) {
  return (
    <FeatureCard index={index} className="flex min-h-[660px] flex-col items-center px-7 pb-8 pt-10 text-center md:px-10">
      <h3 className="relative z-10 text-[clamp(1.9rem,2.8vw,2.7rem)] leading-[1.02] tracking-[-0.045em]">
        More than a number
        <br />
        on the <em className="font-serif text-[1em] tracking-[-0.02em]">scale.</em>
      </h3>

      <div className="relative mt-4 w-full min-h-[380px] flex-1">
        <div aria-hidden className="absolute left-1/2 top-[45%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/25 blur-3xl" />
        <motion.img
          src="/images/people/weight-figure.webp"
          alt=""
          loading="lazy"
          className="absolute left-1/2 top-0 h-full w-auto max-w-none select-none"
          style={{
            x: "-50%",
            WebkitMaskImage: "linear-gradient(to bottom, #000 70%, transparent)",
            maskImage: "linear-gradient(to bottom, #000 70%, transparent)",
          }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          draggable={false}
        />
        <motion.div
          className="absolute left-1/2 top-[80%] flex items-center gap-2.5 whitespace-nowrap rounded-full border border-cloud/30 bg-cloud/90 py-2 pl-2 pr-4 text-[13.5px] font-medium text-navy shadow-[0_14px_30px_-12px_rgba(29,24,20,0.6)]"
          style={{ x: "-50%" }}
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease, delay: 1 } } }}
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-cobalt text-cloud">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="m2.5 6.2 2.3 2.3 4.7-5" />
            </svg>
          </span>
          History, medications and goals in view
        </motion.div>
      </div>

      <div className="relative z-10 mt-6 flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-between sm:text-left">
        <p className="max-w-[17rem] text-[15px] leading-snug text-cloud/80">Your provider considers the whole picture: your history, your medications and what you want from care.</p>
        <Button href={intakeUrl} variant="outline-light" size="sm">
          See if I qualify
        </Button>
      </div>
    </FeatureCard>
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
  const cls = "h-full w-full object-cover [object-position:var(--pos-phone)] md:[object-position:var(--pos)]";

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


