import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { allPages, headTags, llmsTxt, notFoundSeo, seoForPath, sitemapXml, type PageSeo } from "./src/seo/seo";

/** Fill the <!--seo-head--> and <!--seo-body--> markers in index.html for one page. */
function renderPage(html: string, page: PageSeo) {
  return html
    .replace(/<!--seo-head-->[\s\S]*?<!--\/seo-head-->/, () => `<!--seo-head-->\n    ${headTags(page)}\n    <!--/seo-head-->`)
    .replace(/<!--seo-body-->[\s\S]*?<!--\/seo-body-->/, () => `<!--seo-body-->${page.body}<!--/seo-body-->`);
}

/**
 * Static HTML for every route at build time. Each page gets its own title, description, canonical, social tags,
 * JSON-LD and a plain-HTML copy of its content, so crawlers that don't run JavaScript (most AI crawlers) can
 * read the site. Also writes sitemap.xml, llms.txt and 404.html. SEO data lives in src/seo/seo.ts.
 */
function seoPrerender(): Plugin {
  let outDir = "dist";
  return {
    name: "seo-prerender",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return renderPage(html, seoForPath("/"));
    },
    closeBundle() {
      const template = readFileSync(join(outDir, "index.html"), "utf8");
      const write = (file: string, content: string) => {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, content);
      };
      const pages = allPages();
      for (const page of pages) {
        const file = page.path === "/" ? join(outDir, "index.html") : join(outDir, page.path.slice(1), "index.html");
        write(file, renderPage(template, page));
      }
      write(join(outDir, "404.html"), renderPage(template, notFoundSeo));
      write(join(outDir, "sitemap.xml"), sitemapXml(new Date().toISOString().slice(0, 10)));
      write(join(outDir, "llms.txt"), llmsTxt());
      console.log(`  seo: prerendered ${pages.length} pages, sitemap.xml, llms.txt, 404.html`);
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPrerender()],
  // Use the port the preview tool assigns (PORT) when set; otherwise Vite's usual 5173.
  server: { port: Number(process.env.PORT) || 5173 },
});
