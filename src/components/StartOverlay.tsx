import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { categories } from "../data/content";
import { ease } from "../lib/motion";
import { lockScroll, unlockScroll } from "../lib/smooth";
import { START_EVENT, type StartView } from "../lib/start";
import { ProductArt } from "./Artwork";
import { Arrow, Eyebrow, Logo } from "./ui";

/**
 * Full-screen chooser opened by "Start treatment" buttons.
 * - goals: one photo card per category, each linking to that category's intake
 * - category: that category's products, each linking to its own intake
 */
export function StartOverlay() {
  const [view, setView] = useState<StartView | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => setView((e as CustomEvent<StartView>).detail);
    window.addEventListener(START_EVENT, onOpen);
    return () => window.removeEventListener(START_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!view) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [view]);

  const close = () => setView(null);

  return (
    <AnimatePresence>
      {view && (
        <motion.div
          key="start-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Start treatment"
          className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-navy text-cloud"
          style={{ backgroundImage: "radial-gradient(70% 55% at 50% 0%, rgba(235,203,130,0.22), transparent 70%)" }}
          data-lenis-prevent
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.9, ease }}
        >
          <div className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-cloud/10 bg-navy/85 backdrop-blur-xl md:h-[84px] px-site">
            {view.kind === "category" ? (
              <button onClick={() => setView({ kind: "goals" })} className="group flex items-center gap-3 font-label text-[13px] font-medium uppercase tracking-[0.07em]">
                <Arrow direction="left" className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:-translate-x-1" />
                All goals
              </button>
            ) : (
              <Logo onDark className="h-[30px] md:h-[36px]" />
            )}
            <button
              onClick={close}
              className="group flex items-center gap-3 font-label text-[13px] font-medium uppercase tracking-[0.07em]"
              aria-label="Close"
            >
              Close
              <span className="relative grid h-10 w-10 place-items-center rounded-full border border-cloud/25 transition-colors duration-500 group-hover:border-lime group-hover:bg-lime group-hover:text-navy">
                <span className="absolute h-px w-3.5 rotate-45 bg-current" />
                <span className="absolute h-px w-3.5 -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {view.kind === "goals" ? <GoalsView key="goals" /> : <CategoryView key={`cat-${view.index}`} index={view.index} />}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};
const rise = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease } },
};

function Heading({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <motion.div variants={rise} className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <Eyebrow onDark>{eyebrow}</Eyebrow>
      <h2 className="mt-4 display text-[clamp(1.9rem,3.4vw,3.25rem)]">{title}</h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-cloud/70">{body}</p>
    </motion.div>
  );
}

/**
 * Short lists stack in one column; longer ones (more than three) split into two columns on
 * desktop, with an odd last card centred. Mobile is always one column.
 */
function ChoiceList({ count, children }: { count: number; children: ReactNode }) {
  const twoUp = count > 3;
  return (
    <ul
      className={
        twoUp
          ? "mx-auto mt-6 grid max-w-5xl grid-cols-1 gap-2.5 md:mt-8 md:grid-cols-2 md:gap-3 md:[&>li:last-child:nth-child(odd)]:col-span-2 md:[&>li:last-child:nth-child(odd)]:w-[calc(50%-0.375rem)] md:[&>li:last-child:nth-child(odd)]:justify-self-center"
          : "mx-auto mt-6 flex max-w-2xl flex-col gap-2.5 md:mt-8"
      }
    >
      {children}
    </ul>
  );
}

/** One compact row of the chooser: image, title and a short description. The whole row is the link. */
function ChoiceRow({ href, title, body, media }: { href: string; title: string; body: string; media: ReactNode }) {
  return (
    <motion.li variants={rise}>
      <a
        href={href}
        className="group flex h-full items-center gap-4 rounded-[16px] border border-cloud/10 bg-cloud/[0.06] p-2.5 transition-colors duration-700 ease-expo hover:border-lime/40 hover:bg-cloud/[0.1] md:gap-6 md:p-3"
      >
        <div className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-[12px] md:w-20">{media}</div>
        <div className="min-w-0">
          <h3 className="text-[clamp(1.1rem,1.5vw,1.4rem)] leading-tight tracking-[-0.03em] transition-transform duration-700 ease-expo group-hover:translate-x-1">
            {title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-cloud/65 md:text-[14px]">{body}</p>
        </div>
      </a>
    </motion.li>
  );
}

function GoalsView() {
  return (
    <motion.div className="pb-6 pt-6 md:pb-8 md:pt-8 px-site" variants={stagger} initial="hidden" animate="show" exit="exit">
      <Heading
        eyebrow="Start treatment"
        title="What brings you to Optimum Wellness?"
        body="Choose the area that fits. Your private intake comes next, and a licensed provider reviews it personally."
      />
      <ChoiceList count={categories.length}>
        {categories.map((c) => (
          <ChoiceRow
            key={c.id}
            href={c.intakeUrl}
            title={c.name}
            body={c.blurb}
            media={
              <div className="h-full w-full transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.06]">
                <img src={c.card} alt="" className="h-full w-full object-cover" style={{ objectPosition: c.cardFocus ?? c.focus }} />
              </div>
            }
          />
        ))}
      </ChoiceList>
    </motion.div>
  );
}

function CategoryView({ index }: { index: number }) {
  const category = categories[index];
  return (
    <motion.div className="pb-6 pt-6 md:pb-8 md:pt-8 px-site" variants={stagger} initial="hidden" animate="show" exit="exit">
      <Heading
        eyebrow={category.name}
        title="Which option interests you?"
        body="Every option opens the same intake for this care area. Your provider decides what is clinically appropriate."
      />
      <ChoiceList count={category.products.length}>
        {category.products.map((p) => (
          <ChoiceRow
            key={p.slug}
            href={category.intakeUrl}
            title={p.name}
            body={p.compounded ? `${p.kind}. Compounded medications are not FDA-approved.` : p.compoundedForms ? `${p.kind}. Some forms are compounded and not FDA-approved.` : `${p.kind}. Prescription only.`}
            media={
              <div className="relative h-full w-full bg-[radial-gradient(circle_at_50%_45%,#ffffff,#E6DCCB_75%)]">
                <ProductArt product={p} className="h-full w-full scale-125 transition-transform duration-[1200ms] ease-expo group-hover:scale-[1.35]" />
              </div>
            }
          />
        ))}
      </ChoiceList>
    </motion.div>
  );
}
