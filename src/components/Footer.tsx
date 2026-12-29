import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { brand, categories, links, media, navLinks, partners, platformDisclaimer, productPath, seal } from "../data/content";
import { legalDocs } from "../data/legal";
import { scrollToTop } from "../lib/smooth";
import { openStart } from "../lib/start";
import { FadeUp, LineDraw, SplitReveal } from "./Reveal";
import { Button, Eyebrow, Logo } from "./ui";

const MARQUEE = ["Reviewed by licensed providers", "Filled by a licensed U.S. pharmacy", "Private & secure", "Shipped discreetly if prescribed", "Transparent pricing"];

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-12%", "0%"]);

  return (
    <footer ref={ref} id="contact-footer" data-tone="dark" className="relative overflow-hidden bg-navy text-cloud">
      {/* CTA over photography */}
      <div className="relative isolate overflow-hidden">
        <motion.img src={media.footer} alt="" className="absolute inset-[-12%_0] -z-10 h-[124%] w-full object-cover object-[50%_12%]" style={{ y: imgY }} loading="lazy" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/85 via-navy/45 to-navy/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-transparent to-transparent" />

        <div className="pb-24 pt-28 md:pb-32 md:pt-40 px-site">
          <FadeUp>
            <Eyebrow onDark>
              Start today
            </Eyebrow>
          </FadeUp>
          <div className="mt-8 grid grid-cols-12 items-end gap-y-10 md:gap-x-8">
            <h2 className="display col-span-12 text-[clamp(2.8rem,7vw,7rem)] md:col-span-8">
              <SplitReveal text={"Start whenever\nyou feel *ready.*"} />
            </h2>
            <FadeUp className="col-span-12 md:col-span-4" delay={0.25}>
              <p className="max-w-sm text-[16.5px] leading-relaxed text-cloud/80">
                Pick a care area and complete a short online intake. A licensed provider reviews it and decides what's clinically appropriate for you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  variant="lime"
                  href="#start"
                  onClick={(e) => {
                    e.preventDefault();
                    openStart();
                  }}
                >
                  Start treatment
                </Button>
                <Button variant="outline-light" href={links.patientPortal} arrow={false}>
                  Patient Portal
                </Button>
              </div>
            </FadeUp>
          </div>
        </div>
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
              <li className="text-cloud/75">
                {brand.legalName}, {brand.address.line1}, {brand.address.line2}
              </li>
            </ul>
            <LegitScriptSeal />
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
              {platformDisclaimer}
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
            <span>© 2026 {brand.legalName}. All rights reserved.</span>
            <button onClick={() => scrollToTop({ immediate: false })} className="link-underline">
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** LegitScript certification seal, as their official code writes it: served by LegitScript, linked to the live record. */
function LegitScriptSeal() {
  return (
    <a href={seal.href} target="_blank" rel="noopener" title={seal.title} className="mt-8 block w-fit">
      <img src={seal.src} alt={seal.alt} width={73} height={79} />
    </a>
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
