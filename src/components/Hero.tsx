import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { categories, media } from "../data/content";
import { ease } from "../lib/motion";
import { ProductArt } from "./Artwork";
import { SplitReveal } from "./Reveal";
import { Arrow, Eyebrow } from "./ui";

// Two short lines on the left, so the words sit on open water and never across her face.
const HEADING = "Care that\nfits *you.*";
const DESCRIPTION = "Provider-reviewed plans for weight, hormones, hair, skin and more.";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} id="top" data-tone="dark" className="relative isolate overflow-hidden bg-night text-cloud">
      {/* Phones and tablets: the copy sits above her, the film starts below it, and the cards follow under her face. */}
      <motion.div
        className="absolute inset-x-0 top-[245px] -z-10 h-[66svh] sm:top-[290px] [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_72%,transparent)] lg:inset-0 lg:h-auto lg:[mask-image:none]"
        initial={{ clipPath: "inset(5% 5% 5% 5% round 18px)", scale: 1.12 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
        transition={{ duration: 2, ease }}
      >
        <motion.div className="absolute inset-0" style={reduce ? undefined : { y: videoY }}>
          <video
            className="absolute inset-0 h-full w-full object-cover object-[62%_50%] lg:object-[0%_50%]"
            src={media.heroVideo}
            poster={media.heroPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
          />
        </motion.div>
        {/* Darkness only where words sit: the left side for the headline, the top for the header, the foot for the cards. */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-night/80 via-night/45 via-35% to-transparent to-65% lg:block" />
        <div className="absolute inset-0 hidden bg-gradient-to-b from-night/45 via-transparent via-30% to-night/80 lg:block" />
        <div className="absolute inset-0 bg-night/15 lg:hidden" />
      </motion.div>

      <motion.div
        className="flex min-h-[100svh] flex-col px-site pb-10 pt-28 lg:min-h-[max(100svh,780px)] lg:pt-32"
        style={reduce ? undefined : { y: contentY }}
      >
        <motion.div className="flex flex-col items-center justify-center text-center lg:flex-1 lg:items-start lg:text-left" style={reduce ? undefined : { opacity: fade }}>
          <motion.div initial={{ opacity: 0, y: 16, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, ease, delay: 0.9 }}>
            <Eyebrow onDark className="text-[15px]">
              Licensed online telehealth
            </Eyebrow>
          </motion.div>

          <h1 className="display mt-4 whitespace-nowrap text-[12vw] !leading-[0.98] sm:text-[clamp(3rem,9vw,5rem)] lg:mt-6 lg:text-[clamp(3.6rem,7.4vw,8rem)]">
            <SplitReveal text={HEADING} immediate delay={1.05} stagger={0.07} />
          </h1>

          <motion.p
            className="mt-4 max-w-[20rem] text-[16px] leading-relaxed text-cloud/90 sm:max-w-md lg:mt-7 lg:text-[19px]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease, delay: 1.6 }}
          >
            {DESCRIPTION}
          </motion.p>

        </motion.div>

        {/* Category glass cards: stacked full width on phones, two across on tablets, all seven in one row on desktop */}
        <motion.ul
          className="mt-[40svh] grid grid-cols-1 gap-2 sm:mt-[43svh] sm:grid-cols-2 sm:gap-3 lg:mt-12 lg:grid-cols-7 lg:gap-2"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 1.9 } } }}
          aria-label="Treatment categories"
        >
          {categories.map((c) => (
            <motion.li
              key={c.id}
              className="min-w-0 sm:max-lg:last:col-span-2"
              variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease } } }}
            >
              <a
                href={c.intakeUrl}
                target="_blank"
                rel="noopener"
                aria-label={`Start the ${c.name} intake (opens in a new tab)`}
                className="glass group relative flex h-full items-center gap-3 rounded-[18px] p-2.5 pr-3 lg:gap-2 min-[1400px]:gap-2.5 lg:p-2 lg:pr-1.5 transition-colors duration-500 hover:border-cloud/35 hover:bg-cloud/10"
              >
                <span className="relative h-[64px] w-[56px] lg:h-[58px] lg:w-[38px] min-[1400px]:w-[50px] shrink-0 overflow-hidden rounded-[12px] bg-[radial-gradient(circle_at_50%_40%,rgba(246,242,235,0.5),rgba(243,223,168,0.14)_72%)]">
                  <span className="absolute inset-0 flex items-center justify-center">
                    <ProductArt product={c.products[0]} className="h-[62px] w-[62px] lg:h-[52px] lg:w-[52px] shrink-0 transition-transform duration-700 ease-expo group-hover:-translate-y-0.5 group-hover:scale-110" />
                  </span>
                </span>
                <span className="min-w-0 flex-1 text-left">
                  {/* Phones and tablets: the care area's full name and a short line, with the arrow in the corner. Desktop: short name and View. */}
                  <span className="block pr-9 text-[15.5px] font-medium leading-tight tracking-[-0.01em] lg:hidden">{c.name}</span>
                  <span className="mt-1 block pr-2 text-[12.5px] leading-snug text-cloud/65 lg:hidden">{c.heroLine}</span>
                  <span className="hidden whitespace-nowrap text-[12px] font-medium xl:text-[13px] min-[1400px]:text-[14.5px] leading-tight tracking-[-0.01em] lg:block">{c.short}</span>
                  <span className="mt-1 hidden items-center gap-1.5 text-[12px] text-cloud/60 transition-colors duration-500 group-hover:text-lime lg:flex">
                    Start
                    <Arrow direction="up-right" className="h-2.5 w-2.5 transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </span>
                <span
                  aria-hidden
                  className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border border-cloud/25 transition-colors duration-500 group-hover:border-lime group-hover:bg-lime group-hover:text-navy lg:hidden"
                >
                  <Arrow direction="up-right" className="h-2.5 w-2.5" />
                </span>
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
