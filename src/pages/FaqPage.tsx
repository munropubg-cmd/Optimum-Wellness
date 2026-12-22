import { motion } from "framer-motion";
import { FAQ } from "../components/FAQ";
import { SplitReveal } from "../components/Reveal";
import { Eyebrow } from "../components/ui";
import { moreFaqs, requiredFaqs } from "../data/content";
import { ease } from "../lib/motion";

export function FaqPage() {

  return (
    <main>
      <header className="bg-cloud pb-4 pt-36 md:pt-48 px-site">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}>
          <Eyebrow>Help center</Eyebrow>
        </motion.div>
        <h1 className="display mt-6 max-w-4xl text-[clamp(2.6rem,6vw,5.6rem)] text-navy">
          <SplitReveal text={"Questions people\noften *ask.*"} immediate delay={0.3} />
        </h1>
        <motion.p
          className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          How Optimum Wellness works, who is involved in your care, and what to know about compounded medications, labs, shipping and support.
        </motion.p>
      </header>
      <FAQ id="essentials" items={requiredFaqs} heading={"The things worth\nknowing *first.*"} showAllLink={false} />
      <div className="bg-white">
        <FAQ id="more" items={moreFaqs} heading={"Intake, labs and\neverything *after.*"} showAllLink={false} />
      </div>
    </main>
  );
}
