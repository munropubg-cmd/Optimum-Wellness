import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { categories, type Category } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { openStart } from "../lib/start";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

/** Seven photo cards: four then three on desktop, two across on phones with the last one full width. */
const CARDS = ["weight-management", "peptides", "hormone-therapy", "testosterone", "hair-loss", "skincare", "sexual-health"];

const byId = (id: string) => categories.find((c) => c.id === id)!;

/**
 * Areas of care (after Huel's homepage): centred eyebrow, heading and line; seven photo cards with the title
 * top left and a round arrow bottom left; then a small pill for Lab Testing.
 */
type TreatmentsProps = { id?: string; eyebrow?: string; heading?: string; intro?: string; className?: string };

export function Treatments({
  id = "treatments",
  eyebrow = "Areas of care",
  heading = "Start where you\nfeel it *most.*",
  intro = "Every area of care has its own private intake, read by a licensed provider before anything is prescribed.",
  className = "bg-cloud pb-24 md:pb-36",
}: TreatmentsProps = {}) {
  return (
    <section id={id} className={`${className} px-site`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <FadeUp>
          <Eyebrow>{eyebrow}</Eyebrow>
        </FadeUp>
        <h2 className="display mt-6 text-[clamp(2.4rem,4.8vw,4.6rem)] text-navy">
          <SplitReveal text={heading} />
        </h2>
        <FadeUp delay={0.15}>
          <p className="mx-auto mt-6 max-w-[30rem] text-[16.5px] leading-relaxed text-ink/65">
            {intro}
          </p>
        </FadeUp>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-2.5 md:mt-20 md:grid-cols-12 md:gap-4">
        {CARDS.map((id, i) => (
          <PhotoCard key={id} category={byId(id)} index={i % 4} className={i < 4 ? "aspect-[4/5] md:col-span-3" : i < 6 ? "aspect-[4/5] md:col-span-4 md:aspect-[16/15]" : "col-span-2 aspect-[16/11] md:col-span-4 md:aspect-[16/15]"} />
        ))}
      </div>

      <div className="mx-auto mt-5 max-w-[380px] md:mt-7">
        <PillCard href="/#labs" title="Lab Testing">
          <img src="/images/stock/labs-sample.webp" alt="" loading="lazy" className="h-full w-full object-cover" />
        </PillCard>
      </div>
    </section>
  );
}

/** Opens the full-screen start chooser on this care area's treatments. */
function openCategory(id: string) {
  openStart({ kind: "category", index: categories.findIndex((c) => c.id === id) });
}

function PhotoCard({ category, index, className }: { category: Category; index: number; className: string }) {
  return (
    <motion.a
      href={`/#${category.id}`}
      onClick={(e) => {
        e.preventDefault();
        openCategory(category.id);
      }}
      aria-label={`${category.name}: choose a treatment`}
      className={`group relative block overflow-hidden rounded-[20px] bg-night text-cloud md:rounded-[24px] ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
      variants={{
        hidden: { clipPath: "inset(14% 0% 0% 0% round 24px)", opacity: 0 },
        show: { clipPath: "inset(0% 0% 0% 0% round 24px)", opacity: 1, transition: { duration: 1.3, ease, delay: index * 0.1 } },
      }}
    >
      {/* Optional downward shift: the wrapper moves the photo down and scales it just enough that no gap shows at the top. */}
      <div
        className="absolute inset-0"
        style={category.cardShiftY ? { transform: `translateY(${category.cardShiftY}%) scale(${1 + (category.cardShiftY * 2) / 100})` } : undefined}
      >
        <motion.img
          src={category.card}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.05]"
          style={{ objectPosition: category.cardFocus ?? category.focus }}
          variants={{ hidden: { scale: 1.18 }, show: { scale: 1, transition: { duration: 1.9, ease } } }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent via-35% to-transparent" />
      <h3 className="absolute left-4 right-4 top-4 [text-shadow:0_1px_18px_rgba(13,20,35,0.7)] text-[clamp(1.1rem,1.9vw,1.75rem)] font-medium leading-tight tracking-[-0.025em] md:left-6 md:top-6">{category.name}</h3>
      <span className="absolute bottom-4 left-4 grid h-10 w-10 md:h-11 md:w-11 place-items-center rounded-full bg-white text-navy transition-all duration-500 ease-expo group-hover:bg-lime group-hover:text-white md:bottom-6 md:left-6">
        <Arrow className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:translate-x-0.5" />
      </span>
    </motion.a>
  );
}

function PillCard({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <motion.a
      href={href}
      className="group flex items-center gap-4 rounded-full border border-navy/[0.07] bg-white py-2.5 pl-2.5 pr-3 transition-colors duration-500 hover:border-navy/20"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 0.9, ease, delay: 0.2 }}
    >
      <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#E3EDF9]">{children}</span>
      <span className="flex-1 text-[17px] font-medium tracking-[-0.02em] text-navy">{title}</span>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition-colors duration-500 group-hover:border-navy group-hover:bg-navy group-hover:text-cloud">
        <Arrow className="h-3 w-3" />
      </span>
    </motion.a>
  );
}
