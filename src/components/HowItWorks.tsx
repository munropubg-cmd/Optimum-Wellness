import { motion } from "framer-motion";
import { media, steps } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { openStart } from "../lib/start";
import { FadeUp, SplitReveal } from "./Reveal";
import { StepIcon } from "./StepIcon";
import { Button, Eyebrow } from "./ui";

export function HowItWorks() {
  return (
    <section id="how-it-works" data-tone="dark" className="relative overflow-hidden bg-navy py-28 text-cloud md:py-40 px-site">
      <div className="absolute inset-0">
        <img src={media.howItWorks} alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/40 via-navy/10 to-navy/45" />
      </div>

      <div className="relative">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <FadeUp>
            <Eyebrow onDark>
              How it works
            </Eyebrow>
          </FadeUp>
          <h2 className="display mt-7 text-[clamp(2.4rem,4.8vw,4.6rem)]">
            <SplitReveal text={"Three steps from\nquestion to *care.*"} />
          </h2>
        </div>

        <ol className="mt-16 grid md:mt-24 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative py-10 md:px-10 md:py-4 md:first:pl-0 md:last:pr-0">
              {i > 0 && (
                <>
                  {/* Hairline dividers draw in: horizontal on mobile, vertical on desktop */}
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-px origin-left bg-cloud/35 md:hidden"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={inViewOnce}
                    transition={{ duration: 1.4, ease, delay: i * 0.15 }}
                  />
                  <motion.span
                    aria-hidden
                    className="absolute bottom-0 left-0 top-0 hidden w-px origin-top bg-cloud/35 md:block"
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={inViewOnce}
                    transition={{ duration: 1.6, ease, delay: i * 0.15 }}
                  />
                </>
              )}

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inViewOnce}
                transition={{ duration: 1.2, ease, delay: 0.1 + i * 0.15 }}
              >
                <div className="flex items-center gap-4 font-label text-[12px] font-medium uppercase tracking-[0.08em] text-cloud/75">
                  <span className="text-lime">Step 0{i + 1}</span>
                  <span className="h-px w-6 bg-cloud/35" />
                  <span>{s.meta}</span>
                </div>

                <StepIcon index={i} className="-ml-3 mt-8 h-28 w-28 text-cloud" />

                <h3 className="mt-6 text-[clamp(1.5rem,2vw,1.9rem)] leading-tight tracking-[-0.035em]">{s.title}</h3>
                <p className="mt-3 max-w-xs text-[15.5px] leading-relaxed text-cloud/75">{s.body}</p>
              </motion.div>
            </li>
          ))}
        </ol>

        <FadeUp className="mt-14 flex justify-center" delay={0.2}>
          <Button
            variant="lime"
            href="#start"
            onClick={(e) => {
              e.preventDefault();
              openStart();
            }}
          >
            Answer the questions
          </Button>
        </FadeUp>
      </div>
    </section>
  );
}
