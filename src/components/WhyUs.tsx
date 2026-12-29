import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { partners } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow } from "./ui";

/**
 * Why Optimum Wellness: the client's points (brief section 1) as three cards side by side.
 * Each card holds a small animated interface vignette on its own tint, then a title and a line.
 * The fourth point, Private and secure, sits as a quiet line under the cards.
 */
export function WhyUs() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  // Restart the vignettes every few seconds while the section is on screen.
  const [loop, setLoop] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const t = setInterval(() => setLoop((l) => l + 1), 7000);
    return () => clearInterval(t);
  }, [inView]);

  return (
    <section ref={ref} id="why" className="bg-white py-24 md:py-36 px-site">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <FadeUp>
          <Eyebrow>Why Optimum Wellness</Eyebrow>
        </FadeUp>
        <h2 className="display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)] text-navy">
          <SplitReveal text={"What you can\nexpect from *us.*"} />
        </h2>
      </div>

      <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
        <Card index={0} tint="#DDF1ED" title="Transparent pricing" body="You'll see what a program costs before you commit. No insurance paperwork to chase and no surprise bills later.">
          <PricingUI key={`p${loop}`} play={inView} />
        </Card>
        <Card index={1} tint="#DFEAF7" title="Medication shipped to you" body={`If your provider prescribes treatment, ${partners.pharmacy.name} ships it to your door in discreet packaging.`}>
          <ShippingUI key={`s${loop}`} play={inView} />
        </Card>
        <Card index={2} tint="#E6E9F4" title="Ongoing provider support" body="Your care team is there for follow-ups and adjustments. Any medication can cause side effects, so tell us how you're feeling.">
          <SupportUI key={`c${loop}`} play={inView} />
        </Card>
      </div>

      <FadeUp delay={0.2} className="mt-10 flex justify-center">
        <p className="inline-flex items-center gap-3 rounded-full border border-navy/10 bg-cloud px-5 py-3 text-[14.5px] text-navy">
          <svg viewBox="0 0 20 20" className="h-4 w-4 text-cobalt" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <rect x="4" y="9" width="12" height="8" rx="2" />
            <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
          </svg>
          <span>
            <span className="font-medium">Private & secure.</span> See how we handle your information in our{" "}
            <a href="/privacy-policy" className="underline underline-offset-4">Privacy Policy</a>.
          </span>
        </p>
      </FadeUp>
    </section>
  );
}

function Card({ index, tint, title, body, children }: { index: number; tint: string; title: string; body: string; children: ReactNode }) {
  return (
    <motion.article
      className="flex flex-col rounded-[26px] border border-navy/[0.06] bg-[#F5F8FC] p-3"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 1.1, ease, delay: index * 0.12 }}
    >
      <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-[20px] px-6 md:h-[320px]" style={{ background: tint }}>
        {children}
      </div>
      <div className="px-4 pb-5 pt-6 md:px-5">
        <h3 className="text-[22px] leading-tight tracking-[-0.03em] text-navy">{title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{body}</p>
      </div>
    </motion.article>
  );
}

const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`w-full max-w-[290px] rounded-[16px] bg-white p-4 shadow-[0_24px_40px_-24px_rgba(13,42,71,0.35)] ${className}`}>{children}</div>
);

const Check = ({ on }: { on: boolean }) => (
  <motion.span
    className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-white"
    initial={{ scale: 0 }}
    animate={{ scale: on ? 1 : 0 }}
    transition={{ duration: 0.5, ease }}
  >
    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="m2.5 6.2 2.3 2.3 4.7-5" />
    </svg>
  </motion.span>
);

/** Rows tick in one by one, then the summary chip settles in. No prices are shown until the client confirms them. */
function PricingUI({ play }: { play: boolean }) {
  const rows = [
    ["Program price", "Shown up front"],
    ["Insurance", "Not needed"],
    ["Hidden fees", "None"],
  ];
  return (
    <div className="relative w-full max-w-[290px]">
      <Panel>
        <p className="text-[12px] font-medium text-ink/50">Your program</p>
        <ul className="mt-3 space-y-2.5">
          {rows.map(([k, v], i) => (
            <motion.li
              key={k}
              className="flex items-center gap-3 rounded-[10px] bg-[#F5F8FC] px-3 py-2.5 text-[13px]"
              initial={{ opacity: 0, x: -14 }}
              animate={play ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, ease, delay: 0.2 + i * 0.45 }}
            >
              <span className="flex-1 text-ink/60">{k}</span>
              <span className="font-medium text-navy">{v}</span>
              <CheckDelayed delay={0.5 + i * 0.45} play={play} />
            </motion.li>
          ))}
        </ul>
      </Panel>
      <motion.span
        className="absolute -bottom-4 right-3 rounded-full bg-navy px-3.5 py-1.5 text-[12px] font-medium text-cloud shadow-lg"
        initial={{ opacity: 0, y: 10, scale: 0.9 }}
        animate={play ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.6, ease, delay: 1.9 }}
      >
        You know the cost before you commit
      </motion.span>
    </div>
  );
}

function CheckDelayed({ delay, play }: { delay: number; play: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setOn(true), delay * 1000);
    return () => clearTimeout(t);
  }, [delay, play]);
  return <Check on={on} />;
}

/** A three-stop tracker: the line fills, each stop lights up, and the parcel glides along. */
function ShippingUI({ play }: { play: boolean }) {
  const stops = ["Prescribed", "Prepared", "Shipped"];
  return (
    <Panel>
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-medium text-ink/50">Your order</p>
        <span className="rounded-full bg-[#DFEAF7] px-2.5 py-1 text-[11px] font-medium text-ocean">Discreet packaging</span>
      </div>
      <div className="relative mt-7 h-10">
        <span className="absolute inset-x-[10%] top-[9px] h-[3px] rounded-full bg-navy/10" />
        <motion.span
          className="absolute left-[10%] top-[9px] h-[3px] origin-left rounded-full bg-ocean"
          style={{ width: "80%" }}
          initial={{ scaleX: 0 }}
          animate={play ? { scaleX: 1 } : {}}
          transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
        />
        <motion.span
          className="absolute -top-1 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full bg-ocean text-white shadow-md"
          initial={{ left: "10%" }}
          animate={play ? { left: "90%" } : {}}
          transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
            <path d="M2.5 5 8 2.5 13.5 5v6L8 13.5 2.5 11V5Z" />
            <path d="M2.5 5 8 7.5 13.5 5M8 7.5v6" />
          </svg>
        </motion.span>
        {stops.map((s, i) => (
          <span key={s} className="absolute top-8 -translate-x-1/2 text-center" style={{ left: `${10 + i * 40}%` }}>
            <motion.span
              className="block text-[11.5px] font-medium"
              initial={{ color: "rgba(10,10,10,0.35)" }}
              animate={play ? { color: "#0D2A47" } : {}}
              transition={{ duration: 0.4, delay: 0.3 + i * 1.15 }}
            >
              {s}
            </motion.span>
          </span>
        ))}
      </div>
      <p className="mt-8 text-[12px] text-ink/50">Filled by {partners.pharmacy.name}</p>
    </Panel>
  );
}

/** A short exchange: the patient's note, the typing dots, then the care team's reply. */
function SupportUI({ play }: { play: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!play) return;
    const a = setTimeout(() => setPhase(1), 500);
    const b = setTimeout(() => setPhase(2), 1500);
    const c = setTimeout(() => setPhase(3), 3000);
    return () => [a, b, c].forEach(clearTimeout);
  }, [play]);

  return (
    <Panel className="space-y-2.5">
      <div className="flex items-center gap-2.5 border-b border-navy/[0.06] pb-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[11px] font-medium text-cloud">CT</span>
        <div>
          <p className="text-[13px] font-medium text-navy">Your care team</p>
          <p className="text-[11px] text-ink/45">Patient portal</p>
        </div>
      </div>
      <motion.p
        className="ml-auto w-fit max-w-[85%] rounded-[14px] rounded-br-[4px] bg-ocean px-3 py-2 text-[12.5px] leading-snug text-white"
        initial={{ opacity: 0, y: 8 }}
        animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, ease }}
      >
        I've had some mild nausea this week. Is that normal?
      </motion.p>
      {phase === 2 && (
        <motion.span className="flex w-fit gap-1 rounded-[14px] bg-[#F0F3F8] px-3 py-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {[0, 1, 2].map((d) => (
            <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-navy/40" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }} />
          ))}
        </motion.span>
      )}
      <motion.p
        className="w-fit max-w-[85%] rounded-[14px] rounded-bl-[4px] bg-[#F0F3F8] px-3 py-2 text-[12.5px] leading-snug text-navy"
        initial={{ opacity: 0, y: 8 }}
        animate={phase >= 3 ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, ease }}
      >
        Thanks for telling us. Your provider will review this and follow up with you.
      </motion.p>
    </Panel>
  );
}
