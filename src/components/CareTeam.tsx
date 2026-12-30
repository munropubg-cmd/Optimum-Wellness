import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { brand, links, partners } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { FadeUp, SplitReveal } from "./Reveal";
import { Eyebrow } from "./ui";

// Roles stay worded the same way everywhere on the site (compliance best practice).
const roles: { role: string; name: string; body: string; contact?: ReactNode; mark: ReactNode }[] = [
  {
    role: "Technology platform",
    name: brand.name,
    body: "Our website is where you compare treatments, fill in your intake and get help from our team. We are a technology platform, not a medical provider or pharmacy.",
    contact: (
      <a className="link-underline" href={`mailto:${brand.supportEmail}`}>
        {brand.supportEmail}
      </a>
    ),
    mark: <path d="M6 7h20v14H6zM11 25h10M16 21v4" />,
  },
  {
    role: "Medical providers",
    name: partners.provider.name,
    body: "An independent physician group. Its affiliated licensed providers read your answers, ask for more if they need it, and make every treatment decision.",
    contact: (
      <a className="link-underline" href={links.patientPortal} target="_blank" rel="noopener">
        Message your provider in the Patient Portal
      </a>
    ),
    mark: <path d="M10 5v5a6 6 0 0 0 12 0V5M16 16v3a5 5 0 0 0 10 0v-2M26 15a2 2 0 1 0 0-.01" />,
  },
  {
    role: "Licensed U.S. 503A pharmacies",
    name: "Pharmacy partners",
    body: "Once a prescription is approved, one of these licensed U.S. pharmacies fills it and sends it to your door in plain packaging.",
    contact: "Vios Compounding Pharmacy, The Pharmacy Hub, and MediVera Compounding Pharmacy",
    mark: <path d="M12 4h8v4h-8zM11 8h10v18a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V8ZM11 15h10M16 18v6M13 21h6" />,
  },
];

export function CareTeam() {
  return (
    <section id="care" className="relative overflow-hidden bg-paper py-24 md:py-36 px-site">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <FadeUp>
            <Eyebrow>The people involved</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.3rem,4.6vw,4.4rem)] text-navy">
            <SplitReveal text={"Know exactly who\ntakes care of *you.*"} />
          </h2>
        </div>
        <FadeUp delay={0.2} className="self-end md:col-span-4 md:col-start-9">
          <p className="max-w-sm text-[16.5px] leading-relaxed text-ink/70">
            Online care should never feel anonymous. Here is who does what, from your first answer to your front door.
          </p>
        </FadeUp>
      </div>

      {/* Flow line: your intake → your door, with a lime pulse travelling across */}
      <div className="relative mt-16 hidden md:block" aria-hidden>
        <div className="flex justify-between font-label text-[12px] font-medium uppercase tracking-[0.08em] text-slate">
          <span>Your intake</span>
          <span>Your door</span>
        </div>
        <div className="relative mt-3 h-px bg-navy/15">
          <motion.div
            className="absolute inset-y-0 left-0 origin-left bg-navy"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={inViewOnce}
            transition={{ duration: 2.2, ease }}
            style={{ right: 0 }}
          />
          <motion.span
            className="absolute -top-[5px] h-[11px] w-[11px] rounded-full bg-lime shadow-[0_0_0_5px_rgba(235,203,130,0.25)]"
            animate={{ left: ["0%", "100%"] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.6 }}
          />
          {[1 / 6, 3 / 6, 5 / 6].map((x) => (
            <span key={x} className="absolute -top-[4px] h-[9px] w-[9px] -translate-x-1/2 rounded-full border border-navy bg-white" style={{ left: `${x * 100}%` }} />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
        {roles.map((r, i) => (
          <motion.article
            key={r.name}
            className={`relative flex flex-col rounded-[24px] p-7 md:p-8 ${i === 1 ? "bg-navy text-cloud" : "bg-mist text-navy"}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inViewOnce}
            transition={{ duration: 1.1, ease, delay: 0.2 + i * 0.15 }}
          >
            <div className="flex items-center justify-between">
              <span className={`grid h-12 w-12 place-items-center rounded-full ${i === 1 ? "bg-cloud/10 text-lime" : "bg-white text-cobalt"}`}>
                <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {r.mark}
                </svg>
              </span>
              <span className={`font-label text-[12px] font-medium uppercase tracking-[0.08em] ${i === 1 ? "text-sky" : "text-slate"}`}>0{i + 1}</span>
            </div>
            <p className={`mt-10 text-[14px] font-medium ${i === 1 ? "text-sky" : "text-cobalt"}`}>{r.role}</p>
            <h3 className="mt-1 text-[clamp(1.6rem,2.2vw,2.1rem)] leading-tight tracking-[-0.04em]">{r.name}</h3>
            <p className={`mt-4 text-[15.5px] leading-relaxed ${i === 1 ? "text-cloud/75" : "text-ink/70"}`}>{r.body}</p>
            {r.contact && <p className={`mt-6 border-t pt-5 text-[14px] ${i === 1 ? "border-cloud/15 text-cloud/85" : "border-navy/10 text-navy/80"}`}>{r.contact}</p>}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
