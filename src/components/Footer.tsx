import { motion } from "framer-motion";
import { type ReactNode } from "react";
import { brand, categories, links, navLinks, partners, productPath } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { legalDocs } from "../data/legal";
import { scrollToTop } from "../lib/smooth";
import { openStart } from "../lib/start";
import { FadeUp, LineDraw, SplitReveal } from "./Reveal";
import { Button, Eyebrow, Logo } from "./ui";

const MARQUEE = ["Reviewed by licensed providers", "Filled by a licensed U.S. pharmacy", "HIPAA-compliant platform", "Shipped discreetly if prescribed", "Transparent pricing"];

export function Footer() {
  return (
    <footer id="contact-footer" data-tone="dark" className="relative overflow-hidden bg-navy text-cloud">
      {/* CTA panel (after LifeMD's closing panel): sits on a light band above the dark footer */}
      <div data-tone="light" className="bg-cloud px-site pb-16 md:pb-24">
        <CtaPanel />
      </div>

      {/* Credentials marquee */}
      <div className="relative border-y border-cloud/10 py-4 md:py-5">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {Array.from({ length: 3 }).flatMap((_, i) =>
                MARQUEE.map((phrase) => (
                  <span key={`${i}-${phrase}`} className="flex items-center font-label text-[13px] font-medium uppercase tracking-[0.08em] text-cloud/80">
                    <span className="px-6 md:px-8">{phrase}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                  </span>
                )),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Links: brand and support on the left, every treatment grouped by care area on the right */}
      <div className="relative px-site pb-14 pt-20 md:pt-24">
        <div className="grid gap-y-14 md:grid-cols-12 md:gap-x-8">
          <div className="md:col-span-4">
            <Logo onDark layout="stacked" className="h-32 md:h-40" />
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-cloud/70">
              Optimum Wellness is a healthcare technology platform that connects you with licensed providers and a licensed U.S. pharmacy.
            </p>
            <ul className="mt-6 space-y-2 text-[15px]">
              <li>
                <span className="text-cloud/60">Email </span>
                <a href={`mailto:${brand.supportEmail}`} className="link-underline text-cloud">
                  {brand.supportEmail}
                </a>
              </li>
              <li>
                <span className="text-cloud/60">Phone </span>
                <a href={brand.phoneHref} className="link-underline text-cloud">
                  {brand.phone}
                </a>
              </li>
              <li className="text-cloud/75">
                {brand.address.line1}, {brand.address.line2}
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="outline-light" size="sm" href={links.patientPortal} arrow={false}>
                Patient Portal
              </Button>
              <Button variant="outline-light" size="sm" href={links.labOrder} arrow={false}>
                Order labs
              </Button>
            </div>
          </div>

          <div className="md:col-span-8 lg:col-span-7 lg:col-start-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-cloud/10 pb-4">
              <h3 className="font-label text-[12px] font-medium uppercase tracking-[0.08em] text-cloud/55">Treatments</h3>
              <span className="text-[13px] text-cloud/45">{categories.reduce((n, c) => n + c.products.length, 0)} treatments</span>
            </div>
            <div className="mt-8 columns-2 gap-x-8 lg:columns-3">
              {categories.map((c) => (
                <div key={c.id} className="mb-10 break-inside-avoid">
                  <a href={`/#${c.id}`} className="group inline-flex items-center gap-2 text-[15.5px] text-cloud transition-colors duration-500 hover:text-lime">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                    {c.name}
                  </a>
                  <ul className="mt-3.5 space-y-2.5 border-l border-cloud/10 pl-4">
                    {c.products.map((p) => (
                      <FooterLink key={p.slug} href={productPath(p.slug)} small>
                        {p.name}
                      </FooterLink>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Site and legal links as two compact rows */}
        <div className="mt-6 grid gap-6 border-t border-cloud/10 pt-8 md:grid-cols-[auto_1fr] md:gap-x-10">
          <h3 className="font-label text-[12px] font-medium uppercase tracking-[0.08em] text-cloud/55 md:pt-1">Patients</h3>
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {[...navLinks, { label: "Patient Portal", href: links.patientPortal }, { label: "Order Labs", href: links.labOrder }].map((l) => (
              <FooterLink key={l.href} href={l.href}>
                {l.label}
              </FooterLink>
            ))}
          </ul>
          <h3 className="font-label text-[12px] font-medium uppercase tracking-[0.08em] text-cloud/55 md:pt-1">Legal</h3>
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {legalDocs.map((d) => (
              <FooterLink key={d.slug} href={`/${d.slug}`}>
                {d.navLabel}
              </FooterLink>
            ))}
          </ul>
        </div>
      </div>

      {/* Required disclaimer (brief section 7.1): exact wording, readable size and contrast. */}
      <div className="relative pb-10 px-site">
        <LineDraw className="opacity-15" />
        <div className="flex flex-col gap-8 pt-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-4xl space-y-3 text-[14px] leading-relaxed text-cloud/75">
            <p>
              Optimum Wellness is a healthcare technology platform and is not a medical provider or pharmacy. Telehealth services may be available in all 50
              states where clinically appropriate and permitted by applicable law. Clinical care is provided by licensed providers affiliated with{" "}
              {partners.provider.name}, an independent physician group. Prescriptions, if approved, are fulfilled by {partners.pharmacy.name}, a
              licensed U.S. pharmacy.
            </p>
            <p>
              Completing an intake does not guarantee treatment; prescriptions are issued only when a licensed provider determines they are
              clinically appropriate. Compounded medications are not FDA-approved, and the FDA does not evaluate them for safety, effectiveness or
              quality. Individual results vary.
            </p>
            <p>
              Some images on this website are created or enhanced using AI and are shown for illustration only. They do not depict actual patients,
              results, providers, or staff.
            </p>
            <p className="font-medium text-cloud">Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-6 text-[14px] text-cloud/70">
            <span>© 2026 Optimum Wellness. All rights reserved.</span>
            <button onClick={() => scrollToTop({ immediate: false })} className="link-underline">
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}


function FooterLink({ href, children, small = false }: { href: string; children: ReactNode; small?: boolean }) {
  const external = /^https?:/.test(href);
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener" } : {})}
        className={`group inline-flex items-center gap-2 transition-colors duration-500 hover:text-lime ${small ? "text-[14.5px] text-cloud/65" : "text-[15.5px] text-cloud/85"}`}
      >
        <span className="inline-block transition-transform duration-500 ease-expo group-hover:translate-x-1">{children}</span>
      </a>
    </li>
  );
}

/**
 * Closing call to action: a rounded brand panel. Copy and buttons on the left; on the right a person cut-out with
 * glass cards floating around it. The cut-out is a placeholder for the PNG generated in step 4.
 */
function CtaPanel() {
  const float = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: inViewOnce,
    transition: { duration: 0.9, ease, delay },
  });
  return (
    <motion.div
      className="relative isolate grid overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#1B4F8A_0%,#1F6FA0_55%,#2A9D8F_130%)] md:grid-cols-2"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ duration: 1.1, ease }}
    >
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="relative z-10 p-8 pb-0 md:p-14 md:pr-0 lg:p-20 lg:pr-0">
        <Eyebrow onDark>Whenever you're ready</Eyebrow>
        <h2 className="display mt-6 text-[clamp(2.6rem,5vw,5rem)]">
          <SplitReveal text={"Start whenever\nyou feel *ready.*"} />
        </h2>
        <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-cloud/85">
          Take the private intake at your own pace. A licensed provider reviews it and lets you know what's clinically appropriate for you.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button
            variant="light"
            href="#start"
            onClick={(e) => {
              e.preventDefault();
              openStart();
            }}
          >
            See if I qualify
          </Button>
          <Button variant="outline-light" href={links.patientPortal} arrow={false}>
            Patient Portal
          </Button>
        </div>
      </div>

      <div className="relative min-h-[420px] md:min-h-[560px]">
        <img
          src="/images/people/hrt-person.webp"
          alt=""
          loading="lazy"
          className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 select-none"
          style={{ WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent)", maskImage: "linear-gradient(to bottom, #000 80%, transparent)" }}
          draggable={false}
        />
        <motion.div className="absolute left-[4%] top-[12%] w-[210px] rounded-[18px] border border-white/25 bg-white/15 p-4 backdrop-blur-2xl" {...float(0.4)}>
          <p className="text-[12px] text-cloud/70">Your order</p>
          <p className="mt-1 text-[14px] font-medium">Shipped discreetly</p>
          <p className="mt-0.5 text-[12px] text-cloud/65">Filled by {partners.pharmacy.name}</p>
        </motion.div>
        <motion.div className="absolute right-[4%] top-[42%] w-[200px] rounded-[18px] border border-white/25 bg-white/15 p-4 backdrop-blur-2xl" {...float(0.6)}>
          <p className="text-[12px] text-cloud/70">Provider review</p>
          <p className="mt-1 flex items-center gap-2 text-[14px] font-medium">
            <span className="h-2 w-2 rounded-full bg-[#7FD8CC]" />
            Intake received
          </p>
        </motion.div>
        <motion.div className="absolute bottom-[10%] left-[8%] flex items-center gap-3 rounded-full border border-white/25 bg-white/15 py-2 pl-2 pr-4 backdrop-blur-2xl" {...float(0.8)}>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-cobalt">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <rect x="4" y="9" width="12" height="8" rx="2" />
              <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
            </svg>
          </span>
          <span className="text-[13px] font-medium">HIPAA-compliant platform</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
