import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, Product } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { ProductArt } from "./Artwork";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow, FdaShort, InfoTip, Price, StatusTag } from "./ui";

type Props = { category: Category; products: Product[]; onDetails: (p: Product) => void };

/**
 * Skincare, a light section on purpose: it breaks the run of dark treatment sections.
 * Desktop: the care area's film fills the left column and stays in view while the right column scrolls.
 * The right column is light: eyebrow, heading, summary, then a horizontal slider of fixed-width vertical cards.
 */
export function SkincareSection({ category, products, onDetails }: Props) {
  return (
    <section id={category.id} aria-labelledby={`${category.id}-title`} className="relative bg-cloud text-navy">
      <div className="grid md:grid-cols-2">
        {/* Left: the film */}
        <div className="relative md:order-1">
          <div className="relative aspect-[4/5] overflow-hidden md:sticky md:top-0 md:aspect-auto md:h-[100svh]">
            <Film category={category} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <p className="glass absolute bottom-5 left-5 rounded-full px-4 py-2 text-[13px] text-cloud md:bottom-8 md:left-8">
              {products.length} prescription formulas
            </p>
          </div>
        </div>

        {/* Right: light content */}
        <div className="min-w-0 py-20 pl-[var(--gutter)] md:order-2 md:py-32 md:pl-14 lg:pl-20">
          <FadeUp>
            <Eyebrow>{category.name}</Eyebrow>
          </FadeUp>
          <h2 id={`${category.id}-title`} className="display mt-6 pr-[var(--gutter)] text-[clamp(2.4rem,4vw,4rem)]">
            <SplitReveal text={category.heading} stagger={0.06} />
          </h2>
          <FadeUp delay={0.15}>
            <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-ink/70">{category.summary}</p>
          </FadeUp>

          <CardSlider products={products} intakeUrl={category.intakeUrl} onDetails={onDetails} />

          <p className="mt-8 max-w-md pr-[var(--gutter)] text-[13px] leading-relaxed text-ink/55">
            Completing an intake does not guarantee treatment. Prescriptions are issued only when a licensed provider determines they are clinically
            appropriate. Individual results vary.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Fixed-width cards in a horizontal slider that runs off the right edge, with arrows and a progress line. */
function CardSlider({ products, intakeUrl, onDetails }: { products: Product[]; intakeUrl: string; onDetails: (p: Product) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ atStart: true, atEnd: false, progress: 0, overflow: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({ atStart: el.scrollLeft <= 4, atEnd: el.scrollLeft >= max - 4, progress: max > 0 ? el.scrollLeft / max : 0, overflow: max > 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const step = (d: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("article");
    el?.scrollBy({ left: d * ((card?.clientWidth ?? 340) + 16), behavior: "smooth" });
  };

  return (
    <div className="mt-12">
      <div className="mb-5 flex items-center justify-between gap-4 pr-[var(--gutter)]">
        <p className="text-[14px] text-ink/55">{products.length} treatments · prescribed only when clinically appropriate</p>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              onClick={() => step(d)}
              disabled={d === -1 ? state.atStart : state.atEnd}
              aria-label={d === -1 ? "Previous treatments" : "Next treatments"}
              className="grid h-11 w-11 place-items-center rounded-full border border-navy/20 text-navy transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-cloud disabled:pointer-events-none disabled:opacity-30"
            >
              <Arrow direction={d === -1 ? "left" : "right"} className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      </div>
      <div ref={track} onScroll={measure} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pr-[var(--gutter)]">
        {products.map((p, i) => (
          <SkinCard key={p.slug} product={p} index={i} intakeUrl={intakeUrl} onDetails={() => onDetails(p)} />
        ))}
        <span aria-hidden className="w-px shrink-0" />
      </div>
      <span className="mr-[var(--gutter)] mt-4 block h-px bg-navy/10">
        <span className="block h-full origin-left bg-navy transition-transform duration-300" style={{ transform: `scaleX(${Math.max(0.1, state.progress)})` }} />
      </span>
    </div>
  );
}

/** Borderless vertical card: the product scene on top, then tag and safety info, name, details, actions and the short note. */
function SkinCard({ product, index, intakeUrl, onDetails }: { product: Product; index: number; intakeUrl: string; onDetails: () => void }) {
  return (
    <motion.article
      className="group flex w-[300px] shrink-0 snap-start flex-col md:w-[360px]"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 1.1, ease, delay: index * 0.1 }}
    >
      <button onClick={onDetails} aria-label={`Details for ${product.name}`} className="relative aspect-[4/5] overflow-hidden rounded-[22px]">
        {product.image ? (
          <img src={product.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.05]" />
        ) : (
          // Until a product photo is generated: the pack on a soft studio backdrop, filling the panel.
          <span className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_35%,#FFFFFF_0%,#E3EDF9_55%,#C9DCF0_100%)]">
            <ProductArt product={product} className="absolute inset-[6%] h-[88%] w-[88%] transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.06]" />
          </span>
        )}
        <span className="absolute left-3 top-3 z-10" onClick={(e) => e.stopPropagation()}>
          <StatusTag product={product} onDark={false} />
        </span>
      </button>

      <div className="flex flex-1 flex-col px-1 pb-2 pt-5">
        <div className="relative z-20 flex items-start justify-between gap-3">
          <h3 className="text-[21px] leading-tight tracking-[-0.03em]">{product.name}</h3>
          <InfoTip product={product} onDark={false} />
        </div>
        <p className="mt-1.5 text-[14px] text-ink/60">
          {product.kind} <span className="text-ink/30">·</span> {product.form}
        </p>
        <Price product={product} onDark={false} className="mt-2" />
        <div className="mt-auto flex items-center gap-2 pt-6">
          <Button href={intakeUrl} variant="lime" size="sm" arrow={false} className="flex-1 justify-center">
            Start treatment
          </Button>
          <button
            onClick={onDetails}
            aria-label={`Learn more about ${product.name}`}
            title="Learn more"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy/20 text-navy transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-cloud"
          >
            <Arrow className="h-3 w-3" />
          </button>
        </div>
        <div className="mt-3 min-h-[18px]">
          <FdaShort product={product} onDark={false} />
        </div>
      </div>
    </motion.article>
  );
}

/** The care area's loop; plays only while on screen. Reduced motion gets the still. */
function Film({ category }: { category: Category }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  if (!category.video || reduce) return <img src={category.still} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: category.focus }} loading="lazy" />;
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: category.focus }}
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
