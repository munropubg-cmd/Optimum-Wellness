/**
 * SEO for every route, in one place. Used two ways:
 * 1. In the browser, <SeoManager> (App.tsx) applies the title, description, canonical and social tags on each navigation.
 * 2. At build time, the prerender plugin (vite.config.ts) writes a static HTML file per route with these tags,
 *    JSON-LD, and a plain-HTML copy of the page content, so search engines and AI crawlers that don't run
 *    JavaScript (GPTBot, ClaudeBot, PerplexityBot and others) can read every page.
 *
 * Title rules (client request): lead with one main keyword or treatment, one pipe, no dashes or commas.
 * Copy rules (brief section 7): describe what a medication is and how care works, never outcomes.
 */
import { brand, categories, findProduct, links, moreFaqs, partners, platformDisclaimer, productFacts, productPath, requiredFaqs, seal, steps, type Category, type Faq, type Product } from "../data/content";
import { legalDocs, type Block } from "../data/legal";

export const SITE_URL = "https://www.optimumwellness.net";
const OG_IMAGE = `${SITE_URL}/images/og-image.jpg`;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

export type PageSeo = {
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  jsonLd: Record<string, unknown>[];
  /** Plain semantic HTML of the page's content, placed in #root before React takes over. */
  body: string;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"); // legal copy uses [label](/path)
const article = (word: string) => (/^[aeiou]/i.test(word) && !/^(uni|one)/i.test(word) ? "an" : "a");
const abs = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;
const allFaqs = [...requiredFaqs, ...moreFaqs];

function faqAnswer(f: Faq) {
  return f.links?.length ? `${f.a} ${f.links.map((l) => l.label).join(", ")}` : f.a;
}

const organization = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: brand.name,
  legalName: brand.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo.svg`,
  email: brand.supportEmail,
  slogan: brand.tagline,
  description: `${brand.name} is a healthcare technology platform connecting patients with licensed providers affiliated with ${partners.provider.name}. Prescriptions, if approved, are fulfilled by ${partners.pharmacy.name}.`,
  areaServed: { "@type": "Country", name: "United States" },
};

const website = { "@type": "WebSite", "@id": SITE_ID, url: SITE_URL, name: brand.name, publisher: { "@id": ORG_ID } };

function faqPage(items: Faq[], path: string) {
  return {
    "@type": "FAQPage",
    "@id": `${abs(path)}#faq`,
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: faqAnswer(f) } })),
  };
}

function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
  };
}

/* ---------------------------- static HTML ---------------------------- */

const nav = `<nav aria-label="Main"><a href="/">Optimum Wellness</a> · <a href="/#treatments">Treatments</a> · <a href="/#how-it-works">How it works</a> · <a href="/faq">FAQ</a> · <a href="/contact">Contact</a> · <a href="${links.patientPortal}">Patient Portal</a></nav>`;

const disclaimer = `<footer>
<p>${esc(platformDisclaimer)}</p>
<p>Completing an intake does not guarantee treatment; prescriptions are issued only when a licensed provider determines they are clinically appropriate. Compounded medications are not FDA-approved, and the FDA does not evaluate them for safety, effectiveness or quality. Individual results vary.</p>
<p>Some images on this website are created or enhanced using AI and are shown for illustration only. They do not depict actual patients, results, providers, or staff.</p>
<p>Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911.</p>
<p>${legalDocs.map((d) => `<a href="/${d.slug}">${esc(d.navLabel)}</a>`).join(" · ")}</p>
<p><a href="${seal.href}" target="_blank" title="${seal.title}"><img src="${seal.src}" alt="${seal.alt}" width="73" height="79" /></a></p>
<p>${brand.legalName}, ${brand.address.line1}, ${brand.address.line2}. © 2026 ${brand.legalName}. All rights reserved.</p>
</footer>`;

const faqHtml = (items: Faq[]) =>
  `<section><h2>Frequently asked questions</h2>${items.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(faqAnswer(f))}</p>`).join("")}</section>`;

const stepsHtml = `<section id="how-it-works"><h2>How Optimum Wellness works</h2><ol>${steps
  .map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`)
  .join("")}</ol></section>`;

const wrap = (content: string) => `<div class="seo-static">${nav}<main>${content}</main>${disclaimer}</div>`;

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

function homePage(): PageSeo {
  const body = wrap(`<h1>Online telehealth care, reviewed by licensed providers</h1>
<p>Optimum Wellness connects you with licensed U.S. providers and a licensed U.S. pharmacy through a private online intake. Care areas include weight management, peptide therapy, hormone therapy, testosterone therapy, hair loss, skincare and sexual health. A licensed provider reviews every intake and prescribes only when treatment is clinically appropriate.</p>
<section id="treatments"><h2>Treatments</h2>${categories
    .map(
      (c) => `<section id="${c.id}"><h3>${esc(c.name)}</h3><p>${esc(c.summary)}</p><ul>${c.products
        .map((p) => `<li><a href="${productPath(p.slug)}">${esc(p.name)}</a>: ${esc(productFacts(p))}</li>`)
        .join("")}</ul>${c.note ? `<p>${esc(c.note)}</p>` : ""}<p><a href="${c.intakeUrl}">Start your ${esc(c.name.toLowerCase())} intake</a></p></section>`,
    )
    .join("")}</section>
${stepsHtml}
${faqHtml(requiredFaqs)}`);

  return {
    path: "/",
    title: "Personal Telehealth, From Home | Optimum Wellness",
    description:
      "Private online care for weight, hormones, testosterone, peptides, hair, skin and intimate health. Answer a few questions and a licensed provider reads them.",
    jsonLd: [organization, website, { "@type": "WebPage", "@id": `${SITE_URL}/#webpage`, url: SITE_URL, name: "Personal Telehealth, From Home", isPartOf: { "@id": SITE_ID }, about: { "@id": ORG_ID } }, faqPage(requiredFaqs, "/")],
    body,
  };
}

function productDescription(p: Product) {
  // Lowercase the first letter for mid-sentence use, but leave acronyms such as GLP-1 or PDE5 alone.
  const kind = /^[A-Z][a-z]/.test(p.kind) ? p.kind.charAt(0).toLowerCase() + p.kind.slice(1) : p.kind;
  return `${p.name} is ${article(kind)} ${kind} from Optimum Wellness. Share your history online and a licensed provider decides whether it suits you.`;
}

function productPage(product: Product, category: Category): PageSeo {
  const path = productPath(product.slug);
  const faqs = [
    requiredFaqs[1],
    requiredFaqs[2],
    ...(product.compounded ? [requiredFaqs[3]] : []),
    ...moreFaqs.filter((f) => f.q.startsWith("Can treatments cause side effects")),
    requiredFaqs[0],
    requiredFaqs[4],
  ];
  const related = category.products.filter((p) => p.slug !== product.slug);

  const body = wrap(`<p><a href="/#treatments">Treatments</a> / <a href="/#${category.id}">${esc(category.name)}</a></p>
<article>
<h1>${esc(product.name)}</h1>
<p>${esc(productFacts(product))}</p>
<p>${esc(product.description)}</p>
<dl>
<dt>Care area</dt><dd>${esc(category.name)}</dd>
<dt>Type</dt><dd>${esc(product.kind)}</dd>
${product.form ? `<dt>Form</dt><dd>${esc(product.form)}</dd>\n` : ""}<dt>Status</dt><dd>${product.compounded ? "Compounded, not FDA-approved" : "Prescription medication"}</dd>
<dt>Prescribed</dt><dd>Only if clinically appropriate</dd>
</dl>
<p><a href="${category.intakeUrl}">Start treatment: begin your ${esc(category.name.toLowerCase())} intake</a></p>
<h2>What's included</h2>
<p>A licensed provider affiliated with ${esc(partners.provider.name)} reviews your online intake. If treatment is clinically appropriate, ${esc(partners.pharmacy.name)} fulfills your prescription and ships it in discreet packaging. You can message your care team through the patient portal.</p>
<h2>How ${esc(product.name)} is prescribed</h2>
<p>Your provider reviews your health history, current medications and goals, then decides whether ${esc(product.name)} is right for you. They may ask for more information, lab work or a consultation first. Completing an intake does not guarantee treatment.</p>
${category.note ? `<p>${esc(category.note)}</p>` : ""}
<h2>Possible side effects</h2>
<p>Like any prescription medication, ${esc(product.name)} may cause side effects, and it isn't right for everyone. Your provider reviews your health history before prescribing and can talk you through what to expect.</p>
<h2>Important safety information</h2>
${product.compounded ? "<p>Compounded medications are not FDA-approved. The FDA does not evaluate compounded medications for safety, effectiveness, or quality. They are not a generic version of, or a substitute for, any brand-name product.</p>" : ""}
<p>Individual results vary. Optimum Wellness is not for emergencies. If you are experiencing a medical emergency, call 911.</p>
</article>
${stepsHtml}
${related.length ? `<section><h2>More in ${esc(category.name)}</h2><ul>${related.map((p) => `<li><a href="${productPath(p.slug)}">${esc(p.name)}</a>: ${esc(p.kind)}</li>`).join("")}</ul></section>` : ""}
${faqHtml(faqs)}`);

  return {
    path,
    title: `${product.name} Online | Optimum Wellness`,
    description: productDescription(product),
    jsonLd: [
      {
        "@type": "MedicalWebPage",
        "@id": `${abs(path)}#webpage`,
        url: abs(path),
        name: product.name,
        description: productDescription(product),
        isPartOf: { "@id": SITE_ID },
        publisher: { "@id": ORG_ID },
        audience: { "@type": "PeopleAudience", geographicArea: { "@type": "Country", name: "United States" } },
        about: {
          "@type": "Drug",
          name: product.name,
          description: product.description,
          ...(product.form ? { dosageForm: product.form } : {}),
          prescriptionStatus: "https://schema.org/PrescriptionOnly",
        },
      },
      breadcrumbs([
        { name: "Home", path: "/" },
        { name: category.name, path: `/#${category.id}` },
        { name: product.name, path },
      ]),
      faqPage(faqs, path),
    ],
    body,
  };
}

function faqPageSeo(): PageSeo {
  return {
    path: "/faq",
    title: "Telehealth FAQ | Optimum Wellness",
    description: "Plain answers from Optimum Wellness on who reads your intake, how prescriptions and labs work, what compounded means, and how your order reaches you.",
    jsonLd: [faqPage(allFaqs, "/faq"), breadcrumbs([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])],
    body: wrap(`<h1>Frequently asked questions</h1>
<p>How Optimum Wellness works, who provides your care, and what to know about compounded medications, availability and support.</p>
${faqHtml(allFaqs)}`),
  };
}

function contactPage(): PageSeo {
  return {
    path: "/contact",
    title: "Contact Support | Optimum Wellness",
    description: `Contact Optimum Wellness support at ${brand.supportEmail} for account and order questions, and see who provides your clinical care and fills your prescriptions.`,
    jsonLd: [
      { "@type": "ContactPage", url: abs("/contact"), name: "Contact Optimum Wellness", about: { "@id": ORG_ID } },
      breadcrumbs([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]),
    ],
    body: wrap(`<h1>Contact Optimum Wellness</h1>
<p>Questions about your account, an order or how Optimum Wellness works? Email our team. For questions about your treatment, contact your provider through the patient portal.</p>
<h2>Optimum Wellness support</h2><p><a href="mailto:${brand.supportEmail}">${brand.supportEmail}</a></p>
<h2>Clinical care</h2><p>${esc(partners.provider.name)}, an independent physician group. For questions about your treatment, message your provider in the <a href="${links.patientPortal}">Patient Portal</a>.</p>
<h2>Pharmacy and fulfillment</h2><p>L${esc(partners.pharmacy.list.slice(1))}.</p>`),
  };
}

function blockHtml(b: Block): string {
  switch (b.type) {
    case "p":
    case "notice":
      return `<p>${esc(plain(b.text))}</p>`;
    case "subhead":
      return `<h3>${esc(b.text)}</h3>`;
    case "list":
      return `<ul>${b.items.map((i) => `<li>${esc(plain(i))}</li>`).join("")}</ul>`;
    case "defs":
      return `<dl>${b.items.map((i) => `<dt>${esc(i.term)}</dt><dd>${esc(plain(i.text))}</dd>`).join("")}</dl>`;
  }
}

function legalPages(): PageSeo[] {
  return legalDocs.map((doc) => {
    const path = `/${doc.slug}`;
    return {
      path,
      title: doc.title.startsWith("Optimum Wellness") ? doc.title : `${doc.title} | Optimum Wellness`,
      description: `Read the ${doc.title.startsWith("Optimum Wellness") ? "" : "Optimum Wellness "}${doc.title}, including how it applies to our online telehealth platform. ${doc.dateLabel ?? "Last updated"} ${doc.updated}.`,
      jsonLd: [breadcrumbs([{ name: "Home", path: "/" }, { name: doc.title, path }])],
      body: wrap(`<h1>${esc(doc.title)}</h1><p>${esc(doc.dateLabel ?? "Last updated")} ${esc(doc.updated)}</p>${(doc.intro ?? []).map(blockHtml).join("")}${doc.sections
        .map((s) => `<section><h2>${esc(s.title)}</h2>${s.blocks.map(blockHtml).join("")}</section>`)
        .join("")}`),
    };
  });
}

/* ------------------------------------------------------------------ */
/* Lookup                                                              */
/* ------------------------------------------------------------------ */

export function allPages(): PageSeo[] {
  return [
    homePage(),
    ...categories.flatMap((c) => c.products.map((p) => productPage(p, c))),
    faqPageSeo(),
    contactPage(),
    ...legalPages(),
  ];
}

export const notFoundSeo: PageSeo = {
  path: "/404",
  title: "Page Not Found | Optimum Wellness",
  description: "We could not find that page. Head to the Optimum Wellness homepage to see every care area or contact our team.",
  noindex: true,
  jsonLd: [],
  body: wrap(`<h1>Page not found</h1><p><a href="/">Back to home</a></p>`),
};

export function seoForPath(pathname: string): PageSeo {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/treatments/")) {
    const found = findProduct(path.slice("/treatments/".length));
    return found ? productPage(found.product, found.category) : notFoundSeo;
  }
  return allPages().find((p) => p.path === path) ?? notFoundSeo;
}

/** The <head> tags for a page, as HTML. Used by the prerender plugin. */
export function headTags(page: PageSeo): string {
  const url = abs(page.path);
  const image = page.image ?? OG_IMAGE;
  const graph = page.jsonLd.length ? JSON.stringify({ "@context": "https://schema.org", "@graph": page.jsonLd }).replace(/</g, "\\u003c") : "";
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.noindex ? `<meta name="robots" content="noindex" />` : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    page.noindex ? "" : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${page.path.startsWith("/treatments/") ? "article" : "website"}" />`,
    `<meta property="og:site_name" content="${brand.name}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    graph ? `<script type="application/ld+json" id="seo-jsonld">${graph}</script>` : "",
    page.path === "/" ? `<link rel="preload" as="image" href="/images/stock/hero-poster.webp?v=10" />` : "",
  ]
    .filter(Boolean)
    .join("\n    ");
}

/** sitemap.xml for every indexable page. */
export function sitemapXml(lastmod: string): string {
  const urls = allPages()
    .filter((p) => !p.noindex)
    .map((p) => {
      const priority = p.path === "/" ? "1.0" : p.path.startsWith("/treatments/") ? "0.8" : p.path === "/faq" ? "0.6" : "0.3";
      return `  <url><loc>${abs(p.path)}</loc><lastmod>${lastmod}</lastmod><priority>${priority}</priority></url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

/** llms.txt (llmstxt.org): a plain summary of the site for AI assistants. Low cost; not a ranking factor. */
export function llmsTxt(): string {
  const lines = [
    `# ${brand.name}`,
    "",
    `> ${organization.description} Optimum Wellness offers online intakes for weight management, peptide therapy, hormone therapy, testosterone therapy, hair loss, skincare and sexual health. A licensed provider reviews every intake and prescribes only when treatment is clinically appropriate. Optimum Wellness is not for emergencies.`,
    "",
    "Important: completing an intake does not guarantee treatment. Compounded medications are not FDA-approved, and the FDA does not evaluate them for safety, effectiveness or quality. Individual results vary.",
    "",
    "## Treatments",
    ...categories.flatMap((c) => [
      "",
      `### ${c.name}`,
      ...c.products.map((p) => `- [${p.name}](${abs(productPath(p.slug))}): ${[p.kind, p.form?.toLowerCase()].filter(Boolean).join(", ")}${p.compounded ? " (compounded, not FDA-approved)" : ""}`),
      `- Start the ${c.name.toLowerCase()} intake: ${c.intakeUrl}`,
    ]),
    "",
    "## Help",
    `- [FAQ](${abs("/faq")}): availability, provider review, compounded medications, labs, shipping, support`,
    `- [Contact](${abs("/contact")}): ${brand.supportEmail}`,
    "",
    "## Policies",
    ...legalDocs.map((d) => `- [${d.title}](${abs(`/${d.slug}`)})`),
    "",
  ];
  return lines.join("\n");
}
