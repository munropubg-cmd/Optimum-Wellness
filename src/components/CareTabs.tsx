import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { brand, links, partners } from "../data/content";
import { ease } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow } from "./ui";

const TAB_MS = 6500;

/** Roles are worded the same way everywhere on the site (brief: disclose roles consistently). Images are placeholders. */
const TABS: { role: string; name: string; body: string; image: string; contact: ReactNode }[] = [
  {
    role: "Technology platform",
    name: brand.name,
    body: "Where you explore treatments, complete your intake and reach our support team. Optimum Wellness is a healthcare technology platform, not a medical provider or pharmacy.",
    image: "/images/stills/weight-couple.webp",
    contact: (
      <>
        <a className="link-underline" href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
        <a className="link-underline" href={brand.phoneHref}>{brand.phone}</a>
      </>
    ),
  },
  {
    role: "Licensed medical providers",
    name: partners.provider.name,
    body: "Licensed providers affiliated with Elite Care Health, an independent physician group, read your intake and make every clinical decision about your care.",
    image: "/images/stills/hair-coast.webp",
    contact: (
      <>
        <a className="link-underline" href={`mailto:${partners.provider.email}`}>{partners.provider.email}</a>
        <a className="link-underline" href={partners.provider.phoneHref}>{partners.provider.phone}</a>
      </>
    ),
  },
  {
    role: "Licensed U.S. pharmacy",
    name: partners.pharmacy.name,
    body: "When a provider prescribes treatment, Rx Ave Health, a licensed U.S. pharmacy, prepares your prescription and ships it to you in discreet packaging.",
    image: "/images/stills/peptides.jpg",
    contact: (
      <>
        <a className="link-underline" href={`mailto:${partners.pharmacy.email}`}>{partners.pharmacy.email}</a>
        <a className="link-underline" href={partners.pharmacy.phoneHref}>{partners.pharmacy.phone}</a>
      </>
    ),
  },
  {
    role: "Your patient portal",
    name: "You, in the loop",
    body: "Message your care team, follow your orders and keep your details up to date, all in one private place.",
    image: "/images/stills/sky.jpg",
    contact: (
      <a className="link-underline" href={links.patientPortal} target="_blank" rel="noopener">
        Open the Patient Portal
      </a>
    ),
  },
];

/**
 * Who is involved in your care, as auto-advancing tabs. Top: eyebrow and heading left, description right.
 * Bottom: tabs on the left (each fills a progress line, then hands over to the next), the matching photo on the right.
 */
export function CareTabs() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!inView || paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % TABS.length), TAB_MS);
    return () => clearTimeout(t);
  }, [active, inView, paused]);

  return (
    <section ref={ref} id="care" className="bg-cloud py-24 md:py-36 px-site">
      <div className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <FadeUp>
            <Eyebrow>The people behind your care</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
            <SplitReveal text={"Know exactly who\ncares for *you.*"} />
          </h2>
        </div>
        <FadeUp delay={0.15} className="md:col-span-4 md:col-start-9">
          <p className="max-w-sm text-[16.5px] leading-relaxed text-ink/70">
            Three separate organizations play a part in your care. Here's who each one is, what they do, and how to reach them directly.
          </p>
        </FadeUp>
      </div>

      <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-12 md:gap-8">
        {/* Tabs */}
        <ul className="flex flex-col md:col-span-5" onMouseLeave={() => setPaused(false)}>
          {TABS.map((t, i) => {
            const on = i === active;
            return (
              <li key={t.name} className="border-t border-navy/10 last:border-b">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  className="flex w-full items-baseline gap-5 py-6 text-left md:py-7"
                >
                  <span className={`font-label text-[12px] font-medium tabular-nums transition-colors duration-500 ${on ? "text-cobalt" : "text-navy/35"}`}>0{i + 1}</span>
                  <span className="flex-1">
                    <span className={`block text-[13px] font-medium transition-colors duration-500 ${on ? "text-cobalt" : "text-navy/45"}`}>{t.role}</span>
                    <span className={`mt-1 block text-[clamp(1.4rem,2vw,1.9rem)] leading-tight tracking-[-0.03em] transition-colors duration-500 ${on ? "text-navy" : "text-navy/45"}`}>
                      {t.name}
                    </span>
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
                      className="overflow-hidden"
                    >
                      <div className="pb-7 pl-[calc(12px+1.25rem)]">
                        <p className="max-w-md text-[15.5px] leading-relaxed text-ink/70">{t.body}</p>
                        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[14.5px] text-navy">{t.contact}</p>
                        {/* Phones: the photo sits inside the open tab */}
                        <img src={t.image} alt="" loading="lazy" className="mt-5 aspect-[4/3] w-full rounded-[18px] object-cover md:hidden" />
                        <span className="mt-6 block h-[2px] overflow-hidden rounded-full bg-navy/10">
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
              </li>
            );
          })}
        </ul>

        {/* Photo (desktop) */}
        <div className="relative hidden overflow-hidden rounded-[26px] bg-night md:col-span-7 md:block md:min-h-[600px]">
          <AnimatePresence initial={false}>
            <motion.img
              key={TABS[active].image}
              src={TABS[active].image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 0.9, ease }, scale: { duration: 1.6, ease } }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="glass absolute bottom-6 left-6 rounded-[16px] px-5 py-4 text-cloud"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease }}
            >
              <p className="text-[12.5px] text-cloud/75">{TABS[active].role}</p>
              <p className="mt-0.5 text-[18px] font-medium tracking-[-0.02em]">{TABS[active].name}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
