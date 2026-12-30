import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { brand, links, partners } from "../data/content";
import { ease } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

const TAB_MS = 6500;

/**
 * What happens after a prescription: relevant to every treatment, so it sits between treatment sections.
 * Descriptive only: no outcomes, no timelines. Photos: Lummi stock.
 */
export type ShowcaseTab = { label: string; title: string; body: string; image: string; link?: ReactNode };

const TABS: ShowcaseTab[] = [
  {
    label: "Getting started",
    title: "Your medication arrives",
    body: `If you're prescribed treatment, ${partners.pharmacy.name} ships it to you in discreet packaging, with your provider's instructions. Read them before you begin, and ask us anything that isn't clear.`,
    image: "/images/stock/life-arrives.webp",
  },
  {
    label: "Along the way",
    title: "Check-ins with your provider",
    body: "Your provider may check in on how things are going, and you can message your care team through the patient portal whenever you need to.",
    image: "/images/stock/life-checkin.webp",
    link: (
      <a className="group inline-flex items-center gap-2" href={links.patientPortal} target="_blank" rel="noopener">
        <span className="link-underline">Open the Patient Portal</span>
        <Arrow direction="up-right" className="h-3 w-3" />
      </a>
    ),
  },
  {
    label: "Your plan",
    title: "Refills and adjustments",
    body: "Any change to your dose or plan is a decision for your licensed provider, made with your health history and how you're doing in mind.",
    image: "/images/stock/life-refill.webp",
  },
  {
    label: "Support",
    title: "If something doesn't feel right",
    body: "Any medication can cause side effects. Tell your care team how you're feeling, and if it's ever an emergency, call 911.",
    image: "/images/stock/life-support.webp",
    link: (
      <a className="group inline-flex items-center gap-2" href={`mailto:${brand.supportEmail}`}>
        <span className="link-underline">Email {brand.supportEmail}</span>
        <Arrow className="h-3 w-3" />
      </a>
    ),
  },
];

/**
 * Centred header, then two equal columns: tab cards on the left (the active one opens in mint, runs a progress line
 * and hands over to the next) and the matching photo on the right, the same height as the cards.
 */
type AfterRxProps = { id?: string; eyebrow?: string; heading?: string; intro?: string; tabs?: ShowcaseTab[]; tone?: "cloud" | "white" };

export function AfterRx({
  id = "after-prescription",
  eyebrow = "Life on a program",
  heading = "What happens after\nyou're *prescribed.*",
  intro = "Starting a prescription is the beginning, not the end. Here's what the weeks after look like, whichever program you're on.",
  tabs = TABS,
  tone = "cloud",
}: AfterRxProps = {}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % tabs.length), TAB_MS);
    return () => clearTimeout(t);
  }, [active, inView, paused]);

  return (
    <section ref={ref} id={id} className={`${tone === "white" ? "bg-paper" : "bg-cloud"} py-24 md:py-36 px-site`}>
      {/* Centred header */}
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <FadeUp>
          <Eyebrow>{eyebrow}</Eyebrow>
        </FadeUp>
        <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
          <SplitReveal text={heading} />
        </h2>
        <FadeUp delay={0.15}>
          <p className="mx-auto mt-6 max-w-[32rem] text-[16.5px] leading-relaxed text-ink/65">
            {intro}
          </p>
        </FadeUp>
      </div>

      {/* Two equal columns: tab cards fill the left exactly as tall as the photo on the right */}
      <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-5">
        <ul className="flex flex-col gap-3" onMouseLeave={() => setPaused(false)}>
          {tabs.map((t, i) => {
            const on = i === active;
            return (
              <li key={t.title} className={on ? "md:flex-1" : ""}>
                <div
                  className={`flex h-full flex-col rounded-[22px] border transition-colors duration-500 ${
                    on ? "border-transparent bg-[#EFE3CB]" : "border-navy/[0.08] bg-white hover:border-navy/20"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => {
                      setActive(i);
                      setPaused(true);
                    }}
                    className="flex w-full items-center gap-4 px-6 py-5 text-left md:px-7"
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-label text-[12px] font-medium tabular-nums transition-colors duration-500 ${
                        on ? "bg-white text-cobalt" : "bg-cloud text-navy/50"
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span className="flex-1">
                      <span className={`block text-[12.5px] font-medium ${on ? "text-cobalt" : "text-navy/45"}`}>{t.label}</span>
                      <span className="mt-0.5 block text-[clamp(1.15rem,1.5vw,1.4rem)] leading-tight tracking-[-0.025em] text-navy">{t.title}</span>
                    </span>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-500 ${on ? "rotate-90 border-navy bg-navy text-cloud" : "border-navy/15 text-navy/60"}`}>
                      <Arrow className="h-3 w-3" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        key="panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease }}
                        className="flex flex-1 flex-col overflow-hidden"
                      >
                        <div className="flex flex-1 flex-col px-6 pb-6 md:px-7 md:pl-[4.75rem]">
                          <p className="max-w-md text-[15.5px] leading-relaxed text-ink/75">{t.body}</p>
                          {t.link && <p className="mt-4 text-[14.5px] font-medium text-cobalt">{t.link}</p>}
                          <img src={t.image} alt="" loading="lazy" className="mt-5 aspect-[4/3] w-full rounded-[16px] object-cover md:hidden" />
                          <span className="mt-auto block h-[3px] overflow-hidden rounded-full bg-white/80 pt-0">
                            <motion.span
                              key={`${active}-${paused}`}
                              className="block h-full origin-left bg-lime"
                              initial={{ scaleX: paused ? 1 : 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: paused ? 0 : TAB_MS / 1000, ease: "linear" }}
                            />
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="relative hidden min-h-[540px] overflow-hidden rounded-[26px] bg-night md:block">
          <AnimatePresence initial={false}>
            <motion.img
              key={tabs[active].image}
              src={tabs[active].image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 0.9, ease }, scale: { duration: 1.6, ease } }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <AnimatePresence mode="wait">
            <motion.p
              key={active}
              className="glass absolute bottom-6 left-6 rounded-full px-4 py-2 text-[13.5px] text-cloud"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease }}
            >
              0{active + 1} · {tabs[active].label}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
