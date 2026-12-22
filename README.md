# Karpa telehealth template

React + Vite + Tailwind telehealth site with framer-motion and Lenis. The brand is a placeholder ("Brand") so the template can be re-skinned per client.

## Run

```
npm install
npm run dev
npm run build
```

`npm run build` also prerenders static HTML for every route (for search and AI crawlers) plus `sitemap.xml`, `llms.txt` and `404.html`.

## Rebrand for a client

- **Colours:** `tailwind.config.js`. Token names are roles (navy = main dark background, lime = buttons, cloud = light background). A few gradients use hex values directly in `src/components` and `src/index.css`.
- **Logo:** `Logo` in `src/components/ui.tsx`, plus `public/brand/logo.svg` and `public/brand/favicon.svg`.
- **Name, domain, contacts, partners, links:** `brand`, `links` and `partners` at the top of `src/data/content.ts`.
- **Treatments, products, intake URLs, FAQs:** `src/data/content.ts`.
- **SEO:** `SITE_URL` and page titles in `src/seo/seo.ts`; `public/robots.txt`. Title rule: one main keyword, one pipe, no dashes or commas (for example "Compounded Semaglutide Online | Brand").
- **Legal pages:** `src/data/legal.ts` holds sample text only.
- **Founder section:** placeholder photo `public/images/founder-placeholder.webp` and sample copy in `src/components/Founder.tsx`.

## Structure

- Home sections: `src/pages/Home.tsx`
- Product detail pages: `/treatments/<slug>` (`src/pages/ProductPage.tsx`)
- FAQ, contact and legal pages: `src/pages`

The previous template design is kept on the `v1-original` tag.
