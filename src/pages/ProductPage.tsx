import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { AfterRx, type ShowcaseTab } from "../components/AfterRx";
import { ProductArt } from "../components/Artwork";
import { Compounded } from "../components/Compounded";
import { Medications } from "../components/Medications";
import { Treatments } from "../components/Treatments";
import { FAQ } from "../components/FAQ";
import { FadeUp, SplitReveal } from "../components/Reveal";
import { Arrow, Button, Eyebrow, FDA_NOTE } from "../components/ui";
import { needsFdaNote, findProduct, moreFaqs, partners, productFacts, productPath, requiredFaqs, steps, type Category, type Product } from "../data/content";
import { ease, inViewOnce } from "../lib/motion";
import { NotFound } from "./NotFound";

/**
 * Product detail page, laid out after joinamble.com/nad-injections: product image card beside the title,
 * key facts, one action and expandable details; then how it works, what to expect (the home page's tab showcase with
 * product-specific copy), what compounded means (compounded products only), why Optimum Wellness, related treatments,
 * the medication explainer, the other areas of care and FAQs.
 * Copy stays descriptive (brief section 7): what the medication is and how care works, never outcomes.
 * Amble's benefits and testimonial sections are left out on purpose.
 */
export function ProductPage() {
  const { slug = "" } = useParams();
  const found = findProduct(slug);


  if (!found) return <NotFound />;
  const { product, category } = found;

  return (
    <main className="bg-cloud text-navy">
      <ProductHero product={product} category={category} />
      <Steps category={category} />
      <AfterRx
        id="what-to-expect"
        eyebrow={product.name}
        heading={"What to expect,\nstep by *step.*"}
        intro={`From your intake to your door, here's how care works for ${product.name}. Every decision about treatment is your provider's.`}
        tabs={expectTabs(product, category)}
      />
      {needsFdaNote(product) && <Compounded />}
      <WhyBrand product={product} />
      <Related product={product} category={category} />
      <Medications tone="cloud" heading={"The medicines behind\nour *programs.*"} />
      <Treatments
        id="more-care"
        eyebrow="More areas of care"
        heading={"Care for the rest\nof *you.*"}
        intro="Each area has its own private intake, read by a licensed provider before anything is prescribed."
        className="bg-white py-24 md:py-36"
      />
      <FAQ id="product-faq" items={productFaqs(product)} heading={"Your questions,\n*answered.*"} />
    </main>
  );
}

/** Product-specific copy for the tab showcase. Descriptive only: no outcomes, no timelines. */
function expectTabs(product: Product, category: Category): ShowcaseTab[] {
  const name = product.name; // full name, always with "Compounded" where it applies (brief 7.2)
  return [
    {
      label: "Your options",
      title: product.form ? `How ${name} comes` : "Chosen with your provider",
      body: !product.form ? `Your provider decides whether ${name} is appropriate and, if it's prescribed, which form and dose suit you. It arrives labeled for you.` : `${/,| or /.test(product.form) ? `Options for ${name}: ${product.form.toLowerCase()}.` : `${name} comes as a ${product.form.toLowerCase()}.`} If it's prescribed, your provider decides which form and dose suit you, and it arrives labeled for you.`,
      image: product.image ?? category.card ?? category.still,
    },
    {
      label: "Provider review",
      title: "Read before anything ships",
      body: `A licensed provider with ${partners.provider.name} reads your intake, your history and the medications you take, and may ask for more detail or labs before deciding.`,
      image: "/images/stock/life-checkin.webp",
    },
    {
      label: "Pharmacy",
      title: "Prepared and shipped to you",
      body: `If you're prescribed ${name}, ${partners.pharmacy.name} ${product.compounded ? "prepares it for your prescription and " : ""}ships it in discreet packaging with your provider's instructions.`,
      image: "/images/stock/life-arrives.webp",
    },
    {
      label: "Support",
      title: "Questions along the way",
      body: "Message your care team through the patient portal whenever something comes up. Any medication can cause side effects, so tell your provider how you're feeling. In an emergency, call 911.",
      image: "/images/stock/life-support.webp",
    },
  ];
}

const RX_NOTE = "Prescription only. A licensed provider decides whether treatment is clinically appropriate. Individual results vary.";

function productFaqs(product: Product) {
  const sideEffects = moreFaqs.find((f) => f.q.startsWith("Can treatments cause side effects"));
  const compounded = requiredFaqs.find((f) => f.q.startsWith("Are compounded medications"));
  return [
    requiredFaqs[1], // Is treatment guaranteed?
    requiredFaqs[2], // Do I need to speak with a provider?
    ...(product.compounded && compounded ? [compounded] : []),
    ...(sideEffects ? [sideEffects] : []),
    requiredFaqs[0], // Where are services available?
    requiredFaqs[4], // Emergencies
  ];
}

/** "Compounded Semaglutide" → "Compounded *Semaglutide*": the last word takes the italic serif accent. */
function accentTitle(name: string) {
  const words = name.split(" ");
  const last = words.pop();
  return words.length ? `${words.join(" ")} *${last}*` : `*${last}*`;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const PERKS = [
  { label: "Reviewed by a licensed provider", icon: "M12 3v18M3 12h18" },
  { label: "Private online intake", icon: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3" },
  { label: "Filled by a licensed U.S. pharmacy", icon: "M4 10h16M6 10V6a6 6 0 0 1 12 0v4M5 10l1.5 10h11L19 10" },
  { label: "Discreet shipping, if prescribed", icon: "M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" },
];

function ProductHero({ product, category }: { product: Product; category: Category }) {
  const rows: [string, string][] = [
    ["Care area", category.name],
    ["Type", product.kind],
    ...(product.form ? ([["Form", product.form]] as [string, string][]) : []),
    ["Status", product.compounded ? "Compounded, not FDA-approved" : product.compoundedForms ? "Some forms compounded, not FDA-approved" : "Prescription medication"],
    ["Prescribed", "Only if clinically appropriate"],
  ];

  return (
    <section className="px-site pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="mx-auto grid max-w-[1280px] gap-10 md:grid-cols-[1.05fr_1fr] md:gap-14 lg:gap-20">
        {/* Image card: stays in view while the details scroll on desktop. */}
        <div className="md:sticky md:top-28 md:self-start">
          <motion.div
            className="relative aspect-[4/4.3] overflow-hidden rounded-[28px]"
            style={{ background: "radial-gradient(120% 90% at 50% 30%, #FFFFFF 0%, #E3EAF6 45%, #B9CBEA 100%)" }}
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.1, ease, delay: 0.15 }}
          >
            <div aria-hidden className="absolute inset-x-[18%] bottom-[12%] h-[18%] rounded-[50%] bg-navy/25 blur-2xl" />
            <motion.div
              className="absolute inset-[10%_8%_8%]"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <ProductArt product={product} className="h-full w-full drop-shadow-[0_34px_40px_rgba(13,42,71,0.28)]" />
            </motion.div>
            <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-[13px] font-medium text-navy backdrop-blur-md">
              <span className={`h-1.5 w-1.5 rounded-full ${product.compounded ? "bg-lime" : "bg-cobalt"}`} />
              {product.compounded ? "Compounded" : "Prescription"}
            </span>
            <span className="absolute right-5 top-5 rounded-full bg-white/80 px-3.5 py-1.5 text-[13px] text-navy/80 backdrop-blur-md">{category.short}</span>
          </motion.div>
          <p className="mx-auto mt-4 max-w-md text-center text-[12.5px] leading-relaxed text-slate">
            Illustration for display only. It does not show the actual label, packaging or size of a prescribed medication.
          </p>
        </div>

        <div>
          <motion.nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[13.5px] text-slate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <a href="/#treatments" className="link-underline">
              Treatments
            </a>
            <span aria-hidden>/</span>
            <a href={`/#${category.id}`} className="link-underline">
              {category.name}
            </a>
          </motion.nav>

          <h1 className="display mt-5 text-[clamp(2.6rem,5vw,4.6rem)]">
            <SplitReveal text={accentTitle(product.name)} immediate delay={0.25} />
          </h1>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.5 }}>
            <p className="mt-3 text-[15px] text-slate">
              {productFacts(product)}
            </p>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink/80">{product.description}</p>

            <ul className="mt-7 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {PERKS.map((p) => (
                <li key={p.label} className="flex items-center gap-3 text-[15px] text-ink/85">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-cobalt shadow-[0_6px_16px_-10px_rgba(13,42,71,0.4)]">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
                      <path d={p.icon} />
                    </svg>
                  </span>
                  {p.label}
                </li>
              ))}
            </ul>

            {/* Key facts, in place of Amble's price table. */}
            <dl className="mt-8 overflow-hidden rounded-[20px] border border-navy/10 bg-white">
              {rows.map(([k, v], i) => (
                <div key={k} className={`grid grid-cols-[9.5rem_1fr] gap-4 px-5 py-3.5 text-[15px] ${i ? "border-t border-navy/[0.07]" : ""}`}>
                  <dt className="text-slate">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>

            <a
              href={category.intakeUrl}
              target="_blank"
              rel="noopener"
              className="group mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-lime font-label text-[14px] font-medium uppercase tracking-[0.07em] text-white transition-colors duration-500 ease-expo hover:bg-navy hover:text-cloud"
            >
              Start treatment
              <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
            </a>
            <p className="mt-4 rounded-[14px] bg-mist p-4 text-[13px] leading-relaxed text-ink/75">{needsFdaNote(product) ? `${product.compoundedForms ? product.compoundedForms + " " : ""}${FDA_NOTE}` : RX_NOTE}</p>

            <div className="mt-6 border-t border-navy/10">
              {details(product, category).map((d, i) => (
                <Accordion key={d.title} title={d.title} defaultOpen={i === 0}>
                  {d.body}
                </Accordion>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function details(product: Product, category: Category): { title: string; body: ReactNode }[] {
  return [
    {
      title: "What's included",
      body: (
        <ul className="space-y-2">
          <li>A licensed provider affiliated with {partners.provider.name} reviews your online intake.</li>
          <li>
            If treatment is clinically appropriate, {partners.pharmacy.name} fulfills your prescription and ships it in
            discreet packaging.
          </li>
          <li>You can message your care team through the patient portal.</li>
        </ul>
      ),
    },
    {
      title: "How it's prescribed",
      body: (
        <>
          <p>
            Your provider reviews your health history, current medications and goals, then decides whether {product.name} is right for you. They
            may ask for more information, lab work or a consultation first. Completing an intake does not guarantee treatment.
          </p>
          {category.note && <p className="mt-3">{category.note}</p>}
        </>
      ),
    },
    {
      title: "Possible side effects",
      body: (
        <p>
          Like any prescription medication, {product.name} may cause side effects, and it isn't right for everyone. Your provider reviews your
          health history before prescribing and can talk you through what to expect.
        </p>
      ),
    },
    {
      title: "Important safety information",
      body: (
        <>
          {needsFdaNote(product) && <p>{product.compoundedForms ? `${product.compoundedForms} ` : ""}{FDA_NOTE}</p>}
          <p className={needsFdaNote(product) ? "mt-3" : ""}>Individual results vary.</p>
          <p className="mt-3 font-medium text-navy">Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911.</p>
        </>
      ),
    },
  ];
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-navy/10">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-6 py-5 text-left">
        <span className="text-[17px] tracking-[-0.01em]">{title}</span>
        <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-navy/15">
          <span className="absolute h-px w-3 bg-navy" />
          <motion.span className="absolute h-3 w-px bg-navy" animate={{ scaleY: open ? 0 : 1 }} transition={{ duration: 0.4, ease }} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden"
          >
            <div className="pb-6 pr-12 text-[15px] leading-relaxed text-ink/75">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

function Steps({ category }: { category: Category }) {
  const actions = ["Complete your intake", "Provider review", "Start your program"];
  return (
    <section className="bg-white px-site py-24 md:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <FadeUp>
              <Eyebrow>How it works</Eyebrow>
            </FadeUp>
            <h2 className="display mt-6 text-[clamp(2.3rem,4.2vw,4rem)]">
              <SplitReveal text={"Three steps, at\nyour own *pace.*"} />
            </h2>
          </div>
          <FadeUp delay={0.2}>
            <Button href={category.intakeUrl} variant="navy">
              Get started
            </Button>
          </FadeUp>
        </div>

        <motion.div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3" initial="hidden" whileInView="show" viewport={inViewOnce}>
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              className="flex flex-col rounded-[24px] bg-mist p-7"
              variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease, delay: i * 0.12 } } }}
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white font-serif text-[22px] italic text-cobalt">{i + 1}</span>
                <span className="rounded-full bg-white px-3 py-1 text-[12.5px] text-slate">Step {i + 1}</span>
              </div>
              <h3 className="mt-8 text-[24px] leading-tight tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{s.body}</p>
              <a
                href={category.intakeUrl}
                target="_blank"
                rel="noopener"
                className="group mt-8 flex h-12 items-center justify-center gap-2.5 rounded-full border border-navy/15 bg-white text-[14.5px] transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-cloud"
              >
                {actions[i]}
                <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
              </a>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why Optimum Wellness: three cards, each with a small interface vignette         */
/* ------------------------------------------------------------------ */

function WhyBrand({ product }: { product: Product }) {
  const cards: { title: string; body: string; ui: ReactNode }[] = [
    {
      title: "A provider who reads it all",
      body: "A licensed provider reviews your history, medications and goals before deciding on any treatment.",
      ui: (
        <div className="w-[min(100%,250px)] rounded-[18px] bg-white p-4 shadow-[0_20px_40px_-24px_rgba(13,42,71,0.45)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/30 px-2.5 py-1 text-[12px] text-navy">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M2 6.5 5 9l5-6" />
            </svg>
            Reviewed
          </span>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-14 w-12 shrink-0">
              <ProductArt product={product} className="h-full w-full" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] text-slate">Your treatment request</p>
              <p className="truncate text-[15px] tracking-[-0.01em]">{product.name}</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "A licensed U.S. pharmacy",
      body: `If you're prescribed treatment, ${partners.pharmacy.name} fulfills it and ships it to you in discreet packaging.`,
      ui: (
        <div className="w-[min(100%,250px)] space-y-2">
          {["Prescription received", "Prepared by the pharmacy", "Shipped discreetly"].map((t, i) => (
            <div key={t} className="flex items-center gap-3 rounded-[14px] bg-white px-4 py-3 shadow-[0_14px_30px_-22px_rgba(13,42,71,0.45)]">
              <span className={`h-2 w-2 rounded-full ${i < 2 ? "bg-cobalt" : "bg-navy/20"}`} />
              <span className={`text-[13.5px] ${i < 2 ? "text-navy" : "text-slate"}`}>{t}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Ongoing provider support",
      body: "Message your care team through the patient portal whenever something comes up.",
      ui: (
        <div className="w-[min(100%,250px)] rounded-[18px] bg-white p-4 shadow-[0_20px_40px_-24px_rgba(13,42,71,0.45)]">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-navy font-serif text-[14px] italic text-cloud">V</span>
            <span className="text-[13px] text-navy">Care team</span>
          </div>
          <p className="mt-3 rounded-[14px] rounded-tl-[4px] bg-mist px-3.5 py-2.5 text-[13.5px] leading-snug text-ink/85">
            Hi, how are you feeling on your plan so far?
          </p>
        </div>
      ),
    },
  ];

  return (
    <section className="px-site py-24 md:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="text-center">
          <FadeUp>
            <Eyebrow>Why Optimum Wellness</Eyebrow>
          </FadeUp>
          <h2 className="display mt-6 text-[clamp(2.3rem,4.2vw,4rem)]">
            <SplitReveal text={"Someone in your\ncorner, *always.*"} />
          </h2>
        </div>
        <motion.div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3" initial="hidden" whileInView="show" viewport={inViewOnce}>
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              className="flex min-h-[420px] flex-col rounded-[24px] bg-mist p-7"
              variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease, delay: i * 0.12 } } }}
            >
              <h3 className="text-[22px] tracking-[-0.03em]">{c.title}</h3>
              <div className="flex flex-1 items-center justify-center py-8">{c.ui}</div>
              <p className="text-[15px] leading-relaxed text-ink/70">{c.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Related treatments                                                  */
/* ------------------------------------------------------------------ */

function Related({ product, category }: { product: Product; category: Category }) {
  const others = category.products.filter((p) => p.slug !== product.slug);
  if (!others.length) return null;
  return (
    <section className="bg-white px-site py-24 md:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <FadeUp>
              <Eyebrow>{category.name}</Eyebrow>
            </FadeUp>
            <h2 className="display mt-6 text-[clamp(2.3rem,4.2vw,4rem)]">
              <SplitReveal text={"Other options\nin this *area.*"} />
            </h2>
          </div>
          <FadeUp delay={0.2}>
            <Button href={`/#${category.id}`} variant="outline">
              See all {category.short.toLowerCase()}
            </Button>
          </FadeUp>
        </div>
        <motion.div className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3" initial="hidden" whileInView="show" viewport={inViewOnce}>
          {others.map((p, i) => (
            <motion.a
              key={p.slug}
              href={productPath(p.slug)}
              className="group flex flex-col overflow-hidden rounded-[24px] bg-mist"
              variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease, delay: i * 0.1 } } }}
            >
              <div className="relative aspect-[4/3]" style={{ background: "radial-gradient(90% 80% at 50% 35%, #FFFFFF 0%, #E3EAF6 60%, #CBD8EE 100%)" }}>
                <div className="absolute inset-[10%]">
                  <ProductArt
                    product={p}
                    className="h-full w-full drop-shadow-[0_24px_30px_rgba(13,42,71,0.22)] transition-transform duration-[1200ms] ease-expo group-hover:-translate-y-2"
                  />
                </div>
              </div>
              <div className="flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="text-[12.5px] text-slate">
                    {[p.compounded ? "Compounded" : "Prescription", p.form].filter(Boolean).join(" · ")}
                  </p>
                  <h3 className="mt-1.5 text-[22px] leading-tight tracking-[-0.03em]">{p.name}</h3>
                  <p className="mt-1 text-[14.5px] text-ink/65">{p.kind}</p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-cloud transition-colors duration-500 group-hover:bg-lime group-hover:text-navy">
                  <Arrow className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
