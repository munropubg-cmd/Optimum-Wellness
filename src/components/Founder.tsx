import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { brand, media } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow } from "./ui";

/**
 * The template's founder section. The client has not supplied a founder name, photo or bio yet, so nothing here
 * claims to be a founder: it carries the brand's own note until those arrive.
 */
export function Founder() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <section ref={ref} id="founder" className="relative overflow-hidden bg-cloud py-24 md:py-36 px-site">
      <div className="grid items-center gap-12 md:grid-cols-12 md:gap-8">
        <motion.div
          className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-steel md:col-span-5"
          initial={{ clipPath: "inset(12% 8% 12% 8% round 28px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }}
          viewport={inViewOnce}
          transition={{ duration: 1.6, ease }}
        >
          <motion.img
            src={media.founder}
            alt=""
            className="absolute inset-[-8%_0] h-[116%] w-full object-cover object-[42%_50%]"
            style={reduce ? undefined : { y }}
            loading="lazy"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/60 to-transparent" />
          <div className="glass absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-[18px] px-5 py-4 text-cloud">
            <div>
              <p className="text-[17px] font-medium tracking-[-0.02em]">{brand.name}</p>
              <p className="text-[13.5px] text-cloud/75">Private online care</p>
            </div>
            <span className="h-[3px] w-10 bg-lime" aria-hidden />
          </div>
        </motion.div>

        <div className="md:col-span-6 md:col-start-7">
          <FadeUp>
            <Eyebrow>What we believe</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.3rem,4.4vw,4.3rem)] text-navy">
            <SplitReveal text={"Good care begins\nwith being *heard.*"} />
          </h2>
          <FadeUp delay={0.2}>
            <div className="mt-8 max-w-xl space-y-5 text-[17px] leading-relaxed text-ink/75">
              <p>
                Health questions rarely arrive during office hours. We built Optimum Wellness so you can ask yours from home, in your own
                words, and know that a licensed provider will read every answer.
              </p>
              <p>
                You always see what a treatment is, who is looking at your intake and what happens next. The medical decisions stay where
                they belong: with the provider who knows your history.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap items-end gap-x-6 gap-y-3">
              <span className="font-serif whitespace-nowrap text-[clamp(2.4rem,3.6vw,3.5rem)] italic leading-none text-navy">{brand.name}</span>
              <span className="mb-2 font-label text-[12px] font-medium uppercase tracking-[0.1em] text-slate">{brand.tagline}</span>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
