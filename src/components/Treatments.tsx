import { motion } from "framer-motion";
import { categories, type Category } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { openStart } from "../lib/start";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Button, Eyebrow } from "./ui";

/** Card order: Skincare sits in the centre of the second row. Any care area not listed here is added at the end. */
const ORDER = ["weight-management", "peptides", "hormone-therapy", "testosterone", "skincare", "hair-loss", "sexual-health"];
const rank = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
const CARDS = [...categories].sort((a, b) => rank(a.id) - rank(b.id));

type TreatmentsProps = { id?: string; eyebrow?: string; heading?: string; intro?: string; className?: string };

/** Areas of care. Rows of three on desktop, two across on tablets, stacked on phones. A card left alone on its row runs full width. */
export function Treatments({
  id = "treatments",
  eyebrow = "Treatments",
  heading = "Seven areas of care,\none simple *start.*",
  intro = "Choose a care area to start its private online intake. A licensed provider reviews it and talks you through your options.",
  className = "bg-cloud pb-24 md:pb-36",
}: TreatmentsProps = {}) {
  return (
    <section id={id} className={`${className} px-site`}>
      <div className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <FadeUp>
            <Eyebrow>{eyebrow}</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.4rem,4.8vw,4.6rem)] text-navy">
            <SplitReveal text={heading} />
          </h2>
        </div>
        <FadeUp delay={0.2} className="md:col-span-4 md:col-start-9">
          <p className="max-w-sm text-[16.5px] leading-relaxed text-ink/70">
            {intro}
          </p>
          <Button
            className="mt-6"
            variant="navy"
            href="#start"
            onClick={(e) => {
              e.preventDefault();
              openStart();
            }}
          >
            Start your intake
          </Button>
        </FadeUp>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 lg:gap-5">
        {CARDS.map((c, i) => (
          <TreatmentCard key={c.id} category={c} index={i} />
        ))}
      </div>
    </section>
  );
}

function TreatmentCard({ category, index }: { category: Category; index: number }) {
  const delay = (index % 3) * 0.12;
  const last = index === categories.length - 1;
  const aloneOfThree = last && categories.length % 3 === 1;
  const aloneOfTwo = last && categories.length % 2 === 1;
  return (
    <motion.div initial="hidden" whileInView="show" viewport={inViewOnce} className={`${aloneOfThree ? "lg:col-span-3" : ""} ${aloneOfTwo ? "sm:max-lg:col-span-2" : ""}`}>
      {/* Each card goes straight to that care area's intake. */}
      <motion.a
        href={category.intakeUrl}
        target="_blank"
        rel="noopener"
        aria-label={`Start your ${category.name.toLowerCase()} intake`}
        className={`group relative block overflow-hidden rounded-[22px] bg-night text-cloud aspect-[4/4.6] ${aloneOfTwo ? "sm:max-lg:aspect-[8/4.6]" : ""} ${aloneOfThree ? "lg:aspect-[3/1.05]" : "lg:aspect-[4/4.4]"}`}
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0% round 22px)" },
          show: { clipPath: "inset(0% 0% 0% 0% round 22px)", transition: { duration: 1.4, ease, delay } },
        }}
      >
        <motion.div
          className="absolute inset-0"
          variants={{ hidden: { scale: 1.25 }, show: { scale: 1, transition: { duration: 2, ease, delay } } }}
        >
          <picture>
            {/* A full-width card uses the area's landscape photo instead of cropping the portrait one */}
            {aloneOfThree && <source media="(min-width: 1024px)" srcSet={category.cardWide ?? category.still} />}
            {aloneOfTwo && <source media="(min-width: 640px) and (max-width: 1023px)" srcSet={category.cardWide ?? category.still} />}
            <img
              src={category.card}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.06]"
              style={{ objectPosition: category.cardFocus ?? category.focus }}
            />
          </picture>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/15 to-night/30" />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-7">
          <div className="flex items-start justify-between">
            <span className="glass rounded-full px-3 py-1.5 text-[12.5px] font-medium">
              {category.products.length} {category.products.length === 1 ? "treatment" : "treatments"}
            </span>
            <span className="font-label text-[12px] font-medium tracking-[0.08em] text-cloud/70">0{index + 1}</span>
          </div>
          <div>
            <h3 className="text-[clamp(1.7rem,2.1vw,2.2rem)] leading-[1.02] tracking-[-0.04em]">{category.name}</h3>
            <div className="mt-3 flex items-end justify-between gap-4">
              <p className="max-w-[16rem] text-[15px] leading-snug text-cloud/75">{category.blurb}</p>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cloud text-navy transition-all duration-500 ease-expo group-hover:bg-lime">
                <Arrow direction="up-right" className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </motion.a>
    </motion.div>
  );
}
