import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { brand, media } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow } from "./ui";

/**
 * Founder note. Placeholder name, photo and bio: replace with the client's own.
 * DRAFT COPY: the paragraphs below are sample text.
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
            alt="Founder Name, founder of Brand"
            className="absolute inset-[-8%_0] h-[116%] w-full object-cover object-[50%_20%]"
            style={reduce ? undefined : { y }}
            loading="lazy"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="glass absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-[18px] px-5 py-4 text-cloud">
            <div>
              <p className="text-[17px] font-medium tracking-[-0.02em]">Founder Name</p>
              <p className="text-[13.5px] text-cloud/75">Founder, Brand</p>
            </div>
            <span className="h-[3px] w-10 bg-lime" aria-hidden />
          </div>
        </motion.div>

        <div className="md:col-span-6 md:col-start-7">
          <FadeUp>
            <Eyebrow>Meet our founder</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.3rem,4.4vw,4.3rem)] text-navy">
            <SplitReveal text={"Built for people who\nwant more from *care.*"} />
          </h2>
          <FadeUp delay={0.2}>
            <div className="mt-8 max-w-xl space-y-5 text-[17px] leading-relaxed text-ink/75">
              <p>
                Founder Name started Brand with a simple idea: getting thoughtful, modern care shouldn't mean waiting rooms, confusing
                options or fine print you can't find. It should feel as considered as the rest of your routine.
              </p>
              <p>
                So Brand brings licensed providers, a licensed U.S. pharmacy and clear information together in one place, with
                every treatment decision left to a licensed provider who has reviewed your history.
              </p>
            </div>
            <div className="mt-10 flex items-end gap-6">
              <span className="font-serif text-[56px] italic leading-none text-navy">Founder Name</span>
              <span className="mb-2 font-label text-[12px] font-medium uppercase tracking-[0.1em] text-slate">{brand.tagline}</span>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
