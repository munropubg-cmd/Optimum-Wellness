import { motion } from "framer-motion";
import { type ReactNode } from "react";
import { SplitReveal } from "../components/Reveal";
import { Arrow, Eyebrow } from "../components/ui";
import { brand, links, partners } from "../data/content";
import { ease } from "../lib/motion";

export function ContactPage() {

  return (
    <main className="bg-cloud pb-24 pt-36 md:pb-36 md:pt-48 px-site">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}>
        <Eyebrow>Contact</Eyebrow>
      </motion.div>
      <h1 className="display mt-6 max-w-4xl text-[clamp(2.6rem,6vw,5.6rem)] text-navy">
        <SplitReveal text={"Talk to a person,\nnot a *queue.*"} immediate delay={0.3} />
      </h1>
      <motion.p
        className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
      >
        Questions about your account, an order or how Optimum Wellness works? Call or email our team. For questions about your treatment,
        message your provider through the patient portal.
      </motion.p>

      <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-5">
        <ContactCard dark title="Optimum Wellness support" role="Account, orders and general questions" index={0}>
          <ContactLink href={brand.phoneHref}>{brand.phone}</ContactLink>
          <ContactLink href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</ContactLink>
          <ContactLink href={links.patientPortal}>Patient Portal</ContactLink>
        </ContactCard>
        <ContactCard title="Clinical care" role={`${partners.provider.name}, independent physician group`} index={1}>
          <ContactLink href={`mailto:${partners.provider.email}`}>{partners.provider.email}</ContactLink>
          <ContactLink href={partners.provider.phoneHref}>{partners.provider.phone}</ContactLink>
        </ContactCard>
        <ContactCard title="Pharmacy and fulfillment" role={`${partners.pharmacy.longName}, licensed U.S. pharmacy`} index={2}>
          <ContactLink href={`mailto:${partners.pharmacy.email}`}>{partners.pharmacy.email}</ContactLink>
          <ContactLink href={partners.pharmacy.phoneHref}>{partners.pharmacy.phone}</ContactLink>
        </ContactCard>
        <ContactCard title="Mailing address" role="Optimum Wellness" index={3}>
          <p className="text-[17px] leading-snug">
            {brand.address.line1}
            <br />
            {brand.address.line2}
          </p>
          <ContactLink href={links.labOrder}>Order labs</ContactLink>
        </ContactCard>
      </div>

      <p className="mt-10 rounded-[18px] border border-navy/10 bg-white p-5 text-[15.5px] font-medium text-navy">
        Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911.
      </p>
    </main>
  );
}

function ContactCard({ title, role, children, dark, index }: { title: string; role: string; children: ReactNode; dark?: boolean; index: number }) {
  return (
    <motion.section
      className={`flex min-h-[240px] flex-col rounded-[24px] p-7 md:p-9 ${dark ? "bg-navy text-cloud" : "border border-navy/[0.07] bg-white text-navy"}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease, delay: 0.9 + index * 0.1 }}
    >
      <h2 className="text-[clamp(1.6rem,2.2vw,2.1rem)] leading-tight tracking-[-0.04em]">{title}</h2>
      <p className={`mt-2 text-[15px] ${dark ? "text-cloud/70" : "text-ink/65"}`}>{role}</p>
      <div className="mt-auto flex flex-col gap-2 pt-8">{children}</div>
    </motion.section>
  );
}

function ContactLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="group inline-flex w-fit items-center gap-3 text-[17px]">
      <span className="link-underline">{children}</span>
      <Arrow direction={external ? "up-right" : "right"} className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
    </a>
  );
}
