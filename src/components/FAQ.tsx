import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import { brand, requiredFaqs, type Faq } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, LineDraw, SplitReveal } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

export function FAQ({
  items = requiredFaqs,
  heading = "Honest answers to\nreal *questions.*",
  showAllLink = true,
  id = "faq",
}: {
  items?: Faq[];
  heading?: string;
  showAllLink?: boolean;
  id?: string;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id={id} className="bg-cloud py-24 md:py-36 px-site">
      <div className="grid grid-cols-12 gap-y-14 md:gap-x-8">
        <div className="col-span-12 md:col-span-5">
          <div className="md:sticky md:top-32">
            <FadeUp>
              <Eyebrow>FAQ</Eyebrow>
            </FadeUp>
            <h2 className="display mt-6 text-[clamp(2.3rem,4.2vw,4rem)] text-navy">
              <SplitReveal text={heading} />
            </h2>
            <FadeUp delay={0.2}>
              <p className="mt-6 max-w-xs text-[16px] leading-relaxed text-ink/70">
                Still wondering about something? Email or call us, and a real person on our team will get back to you.
              </p>
              <div className="mt-6 flex flex-col items-start gap-3">
                <a href={`mailto:${brand.supportEmail}`} className="group inline-flex items-center gap-3 text-[15px] text-navy">
                  <span className="link-underline">{brand.supportEmail}</span>
                  <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
                </a>
                <a href={brand.phoneHref} className="group inline-flex items-center gap-3 text-[15px] text-navy">
                  <span className="link-underline">{brand.phone}</span>
                  <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
                </a>
                {showAllLink && (
                  <Link to="/faq" className="group inline-flex items-center gap-3 font-label text-[13px] font-medium uppercase tracking-[0.07em] text-cobalt">
                    <span className="link-underline">See all questions</span>
                    <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </FadeUp>
          </div>
        </div>

        <ul className="col-span-12 md:col-span-7 md:col-start-6">
          {items.map((f, i) => {
            const isOpen = open === i;
            const panelId = `${id}-panel-${i}`;
            return (
              <motion.li
                key={f.q}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inViewOnce}
                transition={{ duration: 1, ease, delay: Math.min(i, 6) * 0.05 }}
                className="text-navy"
              >
                <LineDraw delay={Math.min(i, 6) * 0.05} />
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
                  >
                    <span className="flex items-baseline gap-5 md:gap-7">
                      <span className="font-label text-[12px] font-medium tabular-nums text-slate">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-[clamp(1.1rem,1.6vw,1.45rem)] leading-snug tracking-[-0.025em] transition-transform duration-700 ease-expo group-hover:translate-x-1.5">
                        {f.q}
                      </span>
                    </span>
                    <span
                      className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-500 ease-expo ${
                        isOpen ? "border-navy bg-navy text-lime" : "border-navy/20 group-hover:border-navy"
                      }`}
                    >
                      <span className="absolute h-px w-3.5 bg-current" />
                      <motion.span className="absolute h-3.5 w-px bg-current" animate={{ rotate: isOpen ? 90 : 0, opacity: isOpen ? 0 : 1 }} transition={{ duration: 0.5, ease }} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.7, ease }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-xl pb-7 pl-[calc(12px+1.25rem)] text-[16px] leading-relaxed text-ink/75 md:pl-[calc(12px+1.75rem)]">
                        {f.a}
                        {f.links?.map((l, li) => (
                          <span key={l.href}>
                            {li === 0 ? " " : ", "}
                            <a href={l.href} className="text-cobalt underline decoration-cobalt/30 underline-offset-4 hover:decoration-cobalt">
                              {l.label}
                            </a>
                          </span>
                        ))}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
          <LineDraw />
        </ul>
      </div>
    </section>
  );
}
