import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { categories } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow } from "./ui";

/**
 * Plain-language guide to the medication classes behind the launch treatments. Informative and good for search
 * ("what is a GLP-1 receptor agonist"). Descriptive only: what each class is, never what it does for you.
 * Each card shows a lifestyle photo in a capsule frame (after the reference) and links to its care area.
 */
// Studio portraits generated with BytePlus (scripts/generate-images.py, med-* jobs), each on its own plain backdrop.
const CLASSES: { name: string; body: string; examples: string; image: string; area: string; tint: string }[] = [
  {
    name: "GLP-1 receptor agonists",
    body: "Medicines that act on GLP-1 receptors, part of the body's own hormone signaling. Used in provider-directed weight management programs.",
    examples: "Compounded Semaglutide",
    image: "/images/gen/med-glp1.webp",
    area: "weight-management",
    tint: "#E3EEF9",
  },
  {
    name: "Dual GIP and GLP-1 agonists",
    body: "Medicines that act on two hormone receptors, GIP and GLP-1. Prescribed only when a licensed provider finds it clinically appropriate.",
    examples: "Compounded Tirzepatide",
    image: "/images/gen/med-dual.webp",
    area: "weight-management",
    tint: "#E2F2EF",
  },
  {
    name: "GHRH analogs",
    body: "Peptides modeled on growth hormone-releasing hormone, a signaling molecule the body makes naturally.",
    examples: "Compounded Sermorelin",
    image: "/images/gen/med-ghrh.webp",
    area: "peptides",
    tint: "#EAF0F7",
  },
  {
    name: "Coenzymes and tripeptides",
    body: "NAD+ is a coenzyme found in every cell. Glutathione is a tripeptide built from three amino acids, also found naturally in the body.",
    examples: "Compounded NAD+, Compounded Glutathione",
    image: "/images/gen/med-coenzyme.webp",
    area: "peptides",
    tint: "#E6F3F1",
  },
  {
    name: "Estrogens and progesterone",
    body: "Hormones prescribed within hormone therapy, after a provider evaluation and lab testing where appropriate.",
    examples: "Estradiol, Progesterone, BIEST (20:80)",
    image: "/images/gen/med-hormones.webp",
    area: "hormone-therapy",
    tint: "#EDEFF6",
  },
  {
    name: "5-alpha reductase inhibitors",
    body: "Prescription medicines that act on 5-alpha reductase, an enzyme involved in hormone conversion.",
    examples: "Finasteride, Finasteride / Minoxidil",
    image: "/images/gen/med-5ari.webp",
    area: "hair-loss",
    tint: "#E3EEF9",
  },
  {
    name: "Topical retinoids",
    body: "Derivatives of vitamin A, applied to the skin as a cream or gel and prescribed through skincare programs.",
    examples: "Tretinoin, Tretinoin / Hyaluronate",
    image: "/images/gen/med-retinoid.webp",
    area: "skincare",
    tint: "#E2F2EF",
  },
  {
    name: "PDE5 inhibitors",
    body: "Prescription medicines that act on the PDE5 enzyme, offered through provider-directed sexual health programs.",
    examples: "Sildenafil, Tadalafil",
    image: "/images/gen/med-pde5.webp",
    area: "sexual-health",
    tint: "#EAF0F7",
  },
];

const areaName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";

type MedicationsProps = { eyebrow?: string; heading?: string; intro?: string; tone?: "white" | "cloud" };

export function Medications({
  eyebrow = "Know your medications",
  heading = "Know what you're\nbeing *prescribed.*",
  intro = "A plain-language look at the medicine classes behind each program, so you know what you're reading about before your intake.",
  tone = "white",
}: MedicationsProps = {}) {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ atStart: true, atEnd: false, progress: 0 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({ atStart: el.scrollLeft <= 4, atEnd: el.scrollLeft >= max - 4, progress: max > 0 ? el.scrollLeft / max : 0 });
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
    if (!el) return;
    const card = el.querySelector("article");
    el.scrollBy({ left: d * ((card?.clientWidth ?? 340) + 40), behavior: "smooth" });
  };

  return (
    <section id="medications" className={`${tone === "cloud" ? "bg-cloud" : "bg-white"} py-28 md:py-44`}>
      <div className="grid items-end gap-8 px-site md:grid-cols-12">
        <div className="md:col-span-7">
          <FadeUp>
            <Eyebrow>{eyebrow}</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
            <SplitReveal text={heading} />
          </h2>
        </div>
        <FadeUp delay={0.15} className="flex flex-col items-start gap-6 md:col-span-4 md:col-start-9 md:items-end md:text-right">
          <p className="max-w-sm text-[16.5px] leading-relaxed text-ink/70">
            {intro}
          </p>
          <Button href="/faq" variant="navy">
            Read the FAQ
          </Button>
        </FadeUp>
      </div>

      <div
        ref={track}
        onScroll={measure}
        className="no-scrollbar mt-16 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-[var(--gutter)] pb-2 pl-[var(--gutter)] pr-[calc(var(--gutter)-1.5rem)] md:mt-24 md:gap-10"
      >
        {CLASSES.map((c, i) => {
          return (
            <motion.article
              key={c.name}
              className="group w-[280px] shrink-0 snap-start md:w-[340px]"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inViewOnce}
              transition={{ duration: 1.1, ease, delay: Math.min(i, 4) * 0.08 }}
            >
              {/* Capsule frame: a tall stadium (fully round top and bottom), as in the reference */}
              <div className="relative aspect-[1/1.42] overflow-hidden rounded-[999px]" style={{ background: c.tint }}>
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.06]"
                />
              </div>
              <div className="px-1 pt-7">
                <h3 className="text-[21px] leading-tight tracking-[-0.025em] text-navy">{c.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{c.body}</p>
                <p className="mt-3 text-[13px] text-ink/50">{c.examples}</p>
                <a href={`/#${c.area}`} className="group/link mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-cobalt">
                  <span className="link-underline">{areaName(c.area)}</span>
                  <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover/link:translate-x-1" />
                </a>
              </div>
            </motion.article>
          );
        })}
        <span aria-hidden className="w-px shrink-0" />
      </div>

      <div className="mt-14 flex items-center gap-6 px-site">
        <span className="block h-px flex-1 bg-navy/10">
          <span className="block h-full origin-left bg-navy transition-transform duration-300" style={{ transform: `scaleX(${Math.max(0.08, state.progress)})` }} />
        </span>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              onClick={() => step(d)}
              disabled={d === -1 ? state.atStart : state.atEnd}
              aria-label={d === -1 ? "Previous" : "Next"}
              className="grid h-11 w-11 place-items-center rounded-full border border-navy/20 text-navy transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-cloud disabled:pointer-events-none disabled:opacity-30"
            >
              <Arrow direction={d === -1 ? "left" : "right"} className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
