/**
 * Optimum Wellness site content: copy, links and media. Edit here; components read from this file.
 *
 * Compliance notes (Karpa / LegitScript, see the build brief section 7):
 * - Describe what a medication is, never a result. No percentages, amounts, timelines or guarantees.
 * - GLP-1s are always "Compounded Semaglutide" / "Compounded Tirzepatide".
 * - Every compounded product (and every product with a compounded form) shows FDA_NOTE (ui.tsx) beside its
 *   Start treatment button and price.
 * - Certified December 2026: Testosterone, BPC-157 and MOTS-c may appear. BPC-157 and MOTS-c show the name and labels only.
 *   Still no TB-500, MIC-B12 or Virtual Primary Care.
 * - No phone numbers and no partner contact details anywhere. Pharmacies are named only where Karpa supplied the wording.
 * - Intake URL paths stay exactly as supplied (e.g. "weight-loss"); on-page text says "weight management".
 * - Never use "Doctor Certified", "Certified Dr. Care", "LegitScript certified" or "board-certified".
 */

export const brand = {
  name: "Optimum Wellness",
  /** Brand line only. Never pair it with outcome or results language. Final tagline is pending from the client. */
  tagline: "Telehealth care, personally reviewed",
  domain: "optimumwellness.net",
  supportEmail: "ask@optimumwellness.net",
  legalName: "Optimum Wellness LLC",
  address: { line1: "30 N Gould St, Ste R", line2: "Sheridan, WY 82801" },
};

export const links = {
  patientPortal: "https://patient.optimumwellness.net",
  labOrder: "https://start.optimumwellness.net/lab-order",
};

export const partners = {
  provider: { name: "Elite Care Health" },
  /** `name` reads mid-sentence on every page; `list` is the approved wording for FAQs, Contact and the footer. */
  pharmacy: {
    name: "a licensed U.S. pharmacy",
    list: "licensed U.S. 503A pharmacies: Vios Compounding Pharmacy, The Pharmacy Hub, and MediVera Compounding Pharmacy",
  },
};

/** First paragraph of the required footer disclaimer, word for word (revision request, section 6). */
export const platformDisclaimer = `${brand.legalName} is a healthcare technology platform and is not a medical provider or pharmacy. Telehealth services may be available in all 50 states where clinically appropriate and permitted by applicable law. Clinical care is provided by licensed providers affiliated with ${partners.provider.name}, an independent physician group. Prescriptions, if approved, are fulfilled by ${partners.pharmacy.list}.`;

/** LegitScript seal: the exact link and image that their official code (static.legitscript.com/seals/53140925.js) writes. */
export const seal = {
  href: "https://www.legitscript.com/websites/?checker_keywords=optimumwellness.net",
  title: "Verify LegitScript Approval for www.optimumwellness.net",
  src: "https://static.legitscript.com/seals/53140925.png",
  alt: "Verify Approval for www.optimumwellness.net",
};

export const media = {
  heroVideo: "/videos/hero.mp4?v=12", // rotating film, warm grade: scripts/warm-films.py
  heroPoster: "/images/stock/hero-poster.webp?v=12",
  howItWorks: "/images/how-it-works-bg.jpg",
  footer: "/images/banners/5.jpg",
  founder: "/images/founder-placeholder.webp",
};

export type ProductVisual = "liquid" | "tablet" | "cream" | "gel" | "foam" | "spray" | "patch";

export type Product = {
  slug: string;
  name: string;
  /** Every form of this product is compounded ("Compounded" on the vial label and badge). */
  compounded: boolean;
  /**
   * Some forms are compounded and some are commercial (brief: "Compounded status varies by form").
   * Shown with the Not FDA-approved statement.
   */
  compoundedForms?: string;
  visual: ProductVisual;
  /** Dosage forms, from the treatment guide. Left out where the forms are not confirmed. */
  form?: string;
  /** What it is, in a few words. */
  kind: string;
  description: string;
  /** Product photo for photo-style cards (Skincare). Until set, the pack render is shown on a studio backdrop. */
  image?: string;
  /** Price, shown up front when the client confirms it (pending). Leave unset to hide. */
  price?: string;
  /** Shown first and largest. */
  featured?: boolean;
};

/** "GHRH analog peptide · Vial", or just the type when the forms are not confirmed. */
export const productFacts = (p: Product) => [p.kind, p.form].filter(Boolean).join(" · ");

/** True when any form of the product is compounded, so the Not FDA-approved statement must sit beside it. */
export const needsFdaNote = (p: Product) => p.compounded || !!p.compoundedForms;

export type Category = {
  id: string;
  name: string;
  /** Short label for chips, nav and cards. */
  short: string;
  /** Four or five words under the name on the phone hero cards. Describe the care, never a result. */
  heroLine: string;
  intakeUrl: string;
  /** Two balanced lines; *words* become the italic accent. */
  heading: string;
  summary: string;
  /** One line for the treatment cards and the start chooser. */
  blurb: string;
  /** Background motion for the category's own section, plus the still used as its poster and card image. */
  video?: string;
  still: string;
  card: string;
  /** Landscape version of the card photo, for when the card runs full width. */
  cardWide?: string;
  /** Focal point of the background on desktop, as an object-position value. */
  focus?: string;
  /** Focal point of the background on phones, when it differs. */
  focusPhone?: string;
  /** Focal point of the card image, when it differs from the section background. */
  cardFocus?: string;
  /** Moves the card photo down by this percentage of the card height (the photo is scaled so no gap shows). */
  cardShiftY?: number;
  /** "top": wide footage sits at the top of the section at its natural scale and fades out below. */
  bgFit?: "top";
  products: Product[];
  /** Extra link in the category section (HRT: order labs). */
  secondary?: { label: string; href: string };
  note?: string;
};

const intake = (path: string) => `https://start.optimumwellness.net/${path}/questionnaire`;

const rx = "It is prescribed only if a licensed provider decides it is clinically appropriate for you.";
const comp = "Compounded, not FDA-approved. Individual results vary.";
const varies = "Individual results vary.";

export const categories: Category[] = [
  {
    id: "weight-management",
    name: "Weight Management",
    short: "Weight",
    heroLine: "Provider-directed GLP-1 programs",
    intakeUrl: intake("weight-loss"),
    heading: "Weight care that\nstarts with *you.*",
    summary:
      "A weight management program that begins with your health history, not a one-size plan. A licensed provider decides whether a GLP-1 medication is clinically appropriate for you.",
    blurb: "Compounded Semaglutide and Tirzepatide",
    still: "/images/gen/sec-weight-v5.webp",
    card: "/images/gen/care-weight-v3.webp",
    cardFocus: "50% 50%",
    focus: "80% 0%",
    focusPhone: "70% 0%",
    products: [
      {
        slug: "compounded-semaglutide",
        name: "Compounded Semaglutide",
        compounded: true,
        featured: true,
        visual: "liquid",
        form: "Vial",
        kind: "GLP-1 receptor agonist",
        description: `Compounded Semaglutide is a GLP-1 receptor agonist used within provider-directed weight management programs. ${rx} ${comp}`,
      },
      {
        slug: "compounded-tirzepatide",
        name: "Compounded Tirzepatide",
        compounded: true,
        featured: true,
        visual: "liquid",
        form: "Vial",
        kind: "Dual GIP and GLP-1 receptor agonist",
        description: `Compounded Tirzepatide is a dual GIP and GLP-1 receptor agonist used within provider-directed weight management programs. ${rx} ${comp}`,
      },
    ],
  },
  {
    id: "peptides",
    name: "Peptides",
    short: "Peptides",
    heroLine: "Five compounded peptide options",
    intakeUrl: intake("peptide-therapy"),
    heading: "Peptide therapy,\nreviewed with *care.*",
    summary:
      "Compounded peptide and coenzyme formulations offered through provider-directed programs, after a licensed provider has read your full intake.",
    blurb: "Sermorelin, NAD+, glutathione, BPC-157 and MOTS-c",
    video: "/videos/sections/dna.mp4", // the DNA strand on its own, brown and gold (scripts/warm-films.py); decoration only
    still: "/images/stock/dna-poster.webp",
    card: "/images/gen/care-peptides-v10.webp",
    cardFocus: "50% 0%",
    focus: "50% 40%",
    focusPhone: "60% 40%",
    products: [
      {
        slug: "compounded-sermorelin",
        featured: true,
        name: "Compounded Sermorelin",
        compounded: true,
        visual: "liquid",
        form: "Vial, nasal spray, troche or sublingual film",
        kind: "GHRH analog peptide",
        description: `Compounded Sermorelin is a peptide that acts as a growth hormone-releasing hormone (GHRH) analog, offered through provider-directed treatment programs. ${rx} ${comp}`,
      },
      {
        slug: "compounded-nad",
        featured: true,
        name: "Compounded NAD+",
        compounded: true,
        visual: "liquid",
        form: "Vial, nasal spray or cream",
        kind: "Coenzyme formulation",
        description: `Compounded NAD+ is a formulation of nicotinamide adenine dinucleotide, a coenzyme found in the body, offered through provider-directed treatment programs. ${rx} ${comp}`,
      },
      {
        slug: "compounded-glutathione",
        name: "Compounded Glutathione",
        compounded: true,
        visual: "liquid",
        form: "Vial or troche",
        kind: "Tripeptide formulation",
        description: `Compounded Glutathione is a formulation of glutathione, a tripeptide that occurs naturally in the body, offered through provider-directed treatment programs. ${rx} ${comp}`,
      },
      // Name and labels only for these two: no benefit or mechanism wording.
      {
        slug: "compounded-bpc-157",
        name: "Compounded BPC-157",
        compounded: true,
        visual: "liquid",
        kind: "Compounded peptide",
        description: `Compounded BPC-157 is offered through provider-directed treatment programs. ${rx} ${comp}`,
      },
      {
        slug: "compounded-mots-c",
        name: "Compounded MOTS-c",
        compounded: true,
        visual: "liquid",
        kind: "Compounded peptide",
        description: `Compounded MOTS-c is offered through provider-directed treatment programs. ${rx} ${comp}`,
      },
    ],
  },
  {
    id: "hormone-therapy",
    name: "Hormone Therapy",
    short: "Hormones",
    heroLine: "Estradiol, progesterone and BIEST",
    intakeUrl: intake("hrt"),
    heading: "Hormone care that\nfollows your *labs.*",
    summary:
      "Hormone replacement therapy (HRT) that begins with a provider evaluation and lab testing where appropriate. You can order labs online before or during your intake.",
    blurb: "Estradiol, progesterone and BIEST",
    still: "/images/gen/sec-hormone-v7.webp",
    card: "/images/gen/care-hormone-8k.webp",
    cardFocus: "50% 50%",
    focus: "85% 0%",
    focusPhone: "72% 0%",
    secondary: { label: "Order labs", href: links.labOrder },
    note: "HRT requires a provider evaluation and lab testing where appropriate.",
    products: [
      {
        slug: "estradiol",
        featured: true,
        name: "Estradiol",
        compounded: false,
        compoundedForms: "Capsules are compounded. Tablets are commercially manufactured.",
        visual: "tablet",
        form: "Capsule or tablet",
        kind: "Estrogen hormone",
        description: `Estradiol is an estrogen hormone offered through provider-directed hormone therapy programs. ${rx} ${varies}`,
      },
      {
        slug: "progesterone",
        featured: true,
        name: "Progesterone",
        compounded: false,
        compoundedForms: "The cream is compounded.",
        visual: "tablet",
        form: "Capsule or cream",
        kind: "Progesterone hormone",
        description: `Progesterone is a hormone offered through provider-directed hormone therapy programs. ${rx} ${varies}`,
      },
      {
        slug: "biest",
        name: "BIEST (20:80)",
        compounded: true,
        visual: "tablet",
        form: "Capsule or cream",
        kind: "Estriol and estradiol blend",
        description: `BIEST (20:80) is a compounded blend of two estrogens, estriol and estradiol, offered through provider-directed hormone therapy programs. ${rx} ${comp}`,
      },
    ],
  },
  {
    id: "testosterone",
    name: "Testosterone",
    short: "Testosterone",
    heroLine: "Lab testing always comes first",
    intakeUrl: intake("trt"),
    heading: "Testosterone care,\nguided by your *labs.*",
    summary:
      "Testosterone therapy (TRT) offered through provider-directed programs. Lab testing comes first, and a licensed provider reviews your results before any treatment decision.",
    blurb: "Testosterone Therapy (TRT), with lab testing first",
    still: "/images/gen/sec-testosterone-v9.webp",
    card: "/images/gen/care-testosterone-v9.webp",
    cardFocus: "50% 40%",
    focus: "80% 0%",
    focusPhone: "56% 0%",
    secondary: { label: "Order Labs", href: links.labOrder },
    note: "Testosterone therapy requires lab testing and provider oversight, and is never provided without prior testing.",
    products: [
      {
        slug: "testosterone-therapy",
        featured: true,
        name: "Testosterone Therapy (TRT)",
        compounded: false,
        compoundedForms: "Some forms are compounded.",
        visual: "liquid",
        kind: "Testosterone hormone",
        description: `Testosterone is a hormone offered through provider-directed testosterone therapy programs. ${rx} ${varies}`,
      },
    ],
  },
  {
    id: "hair-loss",
    name: "Hair Loss",
    short: "Hair",
    heroLine: "Finasteride and minoxidil options",
    intakeUrl: intake("hair-loss"),
    heading: "Hair care that\nfeels *personal.*",
    summary:
      "Oral and topical prescription options for hair loss, offered through provider-directed programs. A licensed provider reviews your intake before anything is prescribed.",
    blurb: "Finasteride, minoxidil or both",
    still: "/images/gen/sec-hair-v5.webp",
    card: "/images/gen/care-hair-v2.webp",
    cardFocus: "50% 50%",
    focus: "80% 0%",
    focusPhone: "62% 0%",
    products: [
      {
        slug: "finasteride",
        featured: true,
        name: "Finasteride",
        compounded: false,
        compoundedForms: "Topical drops are compounded.",
        visual: "tablet",
        form: "Tablet or topical drops",
        kind: "5-alpha reductase inhibitor",
        description: `Finasteride is a prescription 5-alpha reductase inhibitor offered through provider-directed hair loss programs. ${rx} ${varies}`,
      },
      {
        slug: "minoxidil",
        featured: true,
        name: "Minoxidil",
        compounded: false,
        visual: "tablet",
        form: "Tablet",
        kind: "Oral vasodilator",
        description: `Oral minoxidil is a prescription vasodilator offered through provider-directed hair loss programs. ${rx} ${varies}`,
      },
      {
        slug: "finasteride-minoxidil",
        name: "Finasteride / Minoxidil",
        compounded: true,
        visual: "tablet",
        form: "Capsule or topical solution",
        kind: "Two-ingredient formula",
        description: `A compounded preparation that combines finasteride and minoxidil, offered through provider-directed hair loss programs. ${rx} ${comp}`,
      },
    ],
  },
  {
    id: "skincare",
    name: "Skincare",
    short: "Skin",
    heroLine: "Prescription creams for your skin",
    intakeUrl: intake("skin-care"),
    heading: "Prescription skin\ncare, made *simple.*",
    summary:
      "Topical prescription formulas offered through provider-directed skincare programs. Share your skin history and goals, and a licensed provider decides what's appropriate.",
    blurb: "Tretinoin and compounded creams",
    video: "/videos/sections/skincare.mp4", // wind through her hair
    still: "/images/stock/sec-skincare-poster.webp",
    card: "/images/gen/care-skin-8k.webp",
    cardFocus: "50% 50%",
    focus: "47% 50%",
    products: [
      {
        slug: "tretinoin",
        image: "/images/gen/shot-tube-label.webp", // generated product shot, aligned by scripts/finish-cutouts.py
        featured: true,
        name: "Tretinoin",
        compounded: true,
        visual: "cream",
        form: "Cream or gel",
        kind: "Topical retinoid",
        description: `Tretinoin is a prescription topical retinoid, a derivative of vitamin A, offered through provider-directed skincare programs. ${rx} ${comp}`,
      },
      {
        slug: "tretinoin-hyaluronate",
        image: "/images/gen/shot-jar-label.webp", // generated product shot, aligned by scripts/finish-cutouts.py
        featured: true,
        name: "Tretinoin / Hyaluronate",
        compounded: true,
        visual: "cream",
        form: "Cream",
        kind: "Retinoid and hyaluronate cream",
        description: `A compounded cream that pairs tretinoin with hyaluronate, offered through provider-directed skincare programs. ${rx} ${comp}`,
      },
      {
        slug: "azelaic-acid-niacinamide",
        image: "/images/gen/shot-pump-label.webp", // generated product shot, aligned by scripts/finish-cutouts.py
        name: "Azelaic Acid / Niacinamide",
        compounded: true,
        visual: "cream",
        form: "Cream",
        kind: "Azelaic acid and niacinamide cream",
        description: `A compounded cream that combines azelaic acid and niacinamide, offered through provider-directed skincare programs. ${rx} ${comp}`,
      },
    ],
  },
  {
    id: "sexual-health",
    name: "Sexual Health",
    short: "Sexual health",
    heroLine: "Private care for men and women",
    intakeUrl: intake("sexual-health"),
    heading: "Intimate health,\nhandled *privately.*",
    summary:
      "Sexual health care for men and women, reviewed privately by a licensed provider. If treatment is prescribed, it ships in plain, discreet packaging.",
    blurb: "Sildenafil, tadalafil and PT-141",
    still: "/images/gen/sec-sexual-v5.webp",
    card: "/images/gen/care-sexual-v2.webp",
    cardWide: "/images/gen/care-sexual-wide-v2.webp",
    cardFocus: "50% 6%",
    focus: "85% 0%",
    focusPhone: "72% 0%",
    products: [
      {
        slug: "sildenafil",
        featured: true,
        name: "Sildenafil",
        compounded: false,
        compoundedForms: "Capsules are compounded. Tablets are commercially manufactured.",
        visual: "tablet",
        form: "Tablet or capsule",
        kind: "PDE5 inhibitor",
        description: `Sildenafil is a PDE5 inhibitor offered through provider-directed sexual health programs. ${rx} ${varies}`,
      },
      {
        slug: "tadalafil",
        featured: true,
        name: "Tadalafil",
        compounded: false,
        compoundedForms: "Capsules, sublingual tablets and troches are compounded. Standard tablets are commercially manufactured.",
        visual: "tablet",
        form: "Tablet, capsule, sublingual tablet or troche",
        kind: "PDE5 inhibitor",
        description: `Tadalafil is a PDE5 inhibitor offered through provider-directed sexual health programs. ${rx} ${varies}`,
      },
      {
        slug: "compounded-pt-141",
        name: "Compounded PT-141",
        compounded: true,
        visual: "liquid",
        form: "Vial",
        kind: "Melanocortin receptor agonist",
        description: `Compounded PT-141 is a peptide that acts as a melanocortin receptor agonist, offered through provider-directed treatment programs for men and women. ${rx} ${comp}`,
      },
    ],
  },
];

export const categoryIndex = (id: string) => categories.findIndex((c) => c.id === id);

/** Each product has its own detail page at /treatments/<slug>. */
export const productPath = (slug: string) => `/treatments/${slug}`;

export function findProduct(slug: string): { product: Product; category: Category } | undefined {
  for (const category of categories) {
    const product = category.products.find((p) => p.slug === slug);
    if (product) return { product, category };
  }
  return undefined;
}

/** How It Works: the client's three steps (brief section 1), with new descriptions. */
export const steps = [
  {
    title: "Complete your intake",
    meta: "Private online intake",
    body: "Tell us about your health history, the medications you take and what you'd like help with. Go at your own pace, from any device.",
  },
  {
    title: "Provider review",
    meta: "Licensed provider",
    body: `A licensed provider with ${partners.provider.name} reads your answers. They may ask follow-up questions, request labs or arrange a consultation before deciding.`,
  },
  {
    title: "Start your program",
    meta: "Licensed U.S. pharmacy",
    body: `If treatment is clinically appropriate, ${partners.pharmacy.name} fills your prescription and ships it to you, and your care team stays close for questions.`,
  },
];

export type Faq = { q: string; a: string; links?: { label: string; href: string }[] };

/** Required FAQs, word for word (brief section 7.5). Do not edit the wording. */
export const requiredFaqs: Faq[] = [
  {
    q: "Where are telehealth services available?",
    a: "Telehealth services may be available in all 50 states where clinically appropriate and permitted by applicable law. Clinical care is provided by licensed medical providers affiliated with an independent physician group.",
  },
  {
    q: "Is treatment guaranteed?",
    a: "No. Completing an intake form or selecting a program does not guarantee treatment. Prescription medications are only provided when a licensed medical provider determines they are clinically appropriate.",
  },
  {
    q: "Do I need to speak with a provider?",
    a: "Your intake is reviewed by a licensed medical provider. Depending on your health history, goals, treatment request, and applicable requirements, the provider may request additional information, lab work, or a consultation before making a treatment decision.",
  },
  {
    q: "Are compounded medications FDA-approved?",
    a: "No. Compounded medications are not FDA-approved. The FDA does not evaluate compounded medications for safety, effectiveness, or quality.",
  },
  {
    q: "Can I use Optimum Wellness for emergency care?",
    a: "No. Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911 or seek immediate medical attention.",
  },
  {
    q: "Who provides the clinical care?",
    a: "Clinical care is provided by independent licensed providers affiliated with Elite Care Health, an independent physician group.",
  },
  {
    q: "Who handles pharmacy and prescription fulfillment?",
    a: `Prescriptions, if approved, are fulfilled by ${partners.pharmacy.list}.`,
  },
];

/** Extra questions for the FAQ page. Descriptive only; no outcome language. */
export const moreFaqs: Faq[] = [
  {
    q: "What happens after I submit my intake?",
    a: "A licensed provider reads it carefully. If they need to know more, they'll reach out with questions, ask for lab work or set up a consultation. You'll hear back either way, including if treatment isn't the right fit.",
  },
  {
    q: "Will I need lab work for hormone therapy?",
    a: "HRT requires a provider evaluation and lab testing where appropriate. You can order labs online whenever you're ready, and your provider will tell you if labs are needed for your plan.",
    links: [{ label: "Order labs", href: links.labOrder }],
  },
  {
    q: "Is lab testing required for testosterone therapy?",
    a: "Yes. Testosterone therapy requires lab testing and provider oversight, and is never provided without prior testing.",
    links: [{ label: "Order labs", href: links.labOrder }],
  },
  {
    q: "Can treatments cause side effects?",
    a: "Yes. Any prescription medication can cause side effects, and no treatment suits everyone. Your provider reviews your history before prescribing and can explain what to watch for. If something doesn't feel right, contact your care team, and call 911 in an emergency.",
  },
  {
    q: "How will my medication arrive?",
    a: "If a licensed provider prescribes treatment, a licensed U.S. pharmacy prepares your prescription and ships it to the address you give us, in plain, discreet packaging.",
  },
  {
    q: "Do I need insurance?",
    a: "No. Programs are self-pay, and pricing is shown up front so you know the cost before you commit.",
  },
  {
    q: "Where do I sign in?",
    a: "Existing patients can sign in to the Optimum Wellness patient portal to message their care team and manage their account.",
    links: [{ label: "Patient Portal", href: links.patientPortal }],
  },
  {
    q: "How do I cancel or ask for a refund?",
    a: "Our Cancellation and Refund Policy explains how to cancel and when refunds may apply. You're also welcome to email our team.",
    links: [
      { label: "Cancellation and Refund Policy", href: "/cancellation-refund-policy" },
      { label: brand.supportEmail, href: `mailto:${brand.supportEmail}` },
    ],
  },
];

export const navLinks = [
  { label: "Treatments", href: "/#treatments" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];
