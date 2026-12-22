import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { categories, type Category } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { openStart } from "../lib/start";
import { ProductArt } from "./Artwork";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

/** The three programs the client leads with get the large photo cards. */
const FEATURED = ["weight-management", "peptides", "hormone-therapy"];
const MORE = ["hair-loss", "skincare", "sexual-health"];

const byId = (id: string) => categories.find((c) => c.id === id)!;

/**
 * Areas of care (after Huel's homepage): centred eyebrow, heading and line; three large photo cards with the title
 * top left and a round arrow bottom left; then four pill cards in a row, each with a small product cut-out.
 */
type TreatmentsProps = { id?: string; eyebrow?: string; heading?: string; intro?: string; className?: string };

export function Treatments({
  id = "treatments",
  eyebrow = "Areas of care",
  heading = "Start where you\nfeel it *most.*",
  intro = "Six areas of care, each with its own private intake, read by a licensed provider before anything is prescribed.",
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

      {/* Three large photo cards */}
      <div className="mt-14 grid gap-3 md:mt-20 md:grid-cols-3 md:gap-4">
        {FEATURED.map((id, i) => (
          <PhotoCard key={id} category={byId(id)} index={i} />
        ))}
      </div>

      {/* Four pill cards */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 md:mt-4 md:gap-4 lg:grid-cols-4">
        {MORE.map((id, i) => {
          const c = byId(id);
          return (
            <PillCard key={id} href={`/#${c.id}`} title={c.name} index={i} onOpen={() => openCategory(c.id)} bare>
              {/* Whole pack, no circle crop, tilted; it straightens a little on hover */}
              <ProductArt
                product={c.products[0]}
                className="absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] -rotate-12 drop-shadow-[0_10px_14px_rgba(13,42,71,0.28)] transition-transform duration-700 ease-expo group-hover:-rotate-3 group-hover:scale-105"
              />
            </PillCard>
          );
        })}
        <PillCard href="/#labs" title="Lab Testing" index={3}>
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

function PhotoCard({ category, index }: { category: Category; index: number }) {
  return (
    <motion.a
      href={`/#${category.id}`}
      onClick={(e) => {
        e.preventDefault();
        openCategory(category.id);
      }}
      aria-label={`${category.name}: choose a treatment`}
      className="group relative block aspect-[4/3] overflow-hidden rounded-[24px] bg-navy text-cloud md:aspect-[4/4.2]"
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
      <div className="absolute inset-0 bg-gradient-to-b from-navy/40 via-transparent via-35% to-transparent" />
      <h3 className="absolute left-5 top-5 [text-shadow:0_2px_28px_rgba(13,42,71,0.55)] text-[clamp(1.4rem,1.9vw,1.75rem)] font-medium leading-tight tracking-[-0.025em] md:left-6 md:top-6">{category.name}</h3>
      <span className="absolute bottom-5 left-5 grid h-11 w-11 place-items-center rounded-full bg-white text-navy transition-all duration-500 ease-expo group-hover:bg-lime group-hover:text-white md:bottom-6 md:left-6">
        <Arrow className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:translate-x-0.5" />
      </span>
    </motion.a>
  );
}

function PillCard({ href, title, index, children, onOpen, bare = false }: { href: string; title: string; index: number; children: ReactNode; onOpen?: () => void; bare?: boolean }) {
  return (
    <motion.a
      href={href}
      onClick={
        onOpen
          ? (e) => {
              e.preventDefault();
              onOpen();
            }
          : undefined
      }
      className="group flex items-center gap-4 rounded-full border border-navy/[0.07] bg-white py-2.5 pl-2.5 pr-3 transition-colors duration-500 hover:border-navy/20"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 0.9, ease, delay: 0.2 + index * 0.08 }}
    >
      <span className={`relative grid h-14 w-14 shrink-0 place-items-center ${bare ? "" : "overflow-hidden rounded-full bg-[#E3EDF9]"}`}>{children}</span>
      <span className="flex-1 text-[17px] font-medium tracking-[-0.02em] text-navy">{title}</span>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition-colors duration-500 group-hover:border-navy group-hover:bg-navy group-hover:text-cloud">
        <Arrow className="h-3 w-3" />
      </span>
    </motion.a>
  );
}
