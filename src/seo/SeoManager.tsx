import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL, seoForPath } from "./seo";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/**
 * Keeps <head> in step with the route on client-side navigation. The first load already has the right
 * tags from the prerendered HTML (vite.config.ts); this covers moving between pages inside the app.
 */
export function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = seoForPath(pathname);
    const url = `${SITE_URL}${page.path === "/" ? "/" : page.path}`;

    document.title = page.title;
    setMeta("name", "description", page.description);
    setMeta("name", "robots", page.noindex ? "noindex" : "index, follow, max-image-preview:large");
    setMeta("property", "og:title", page.title);
    setMeta("property", "og:description", page.description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", page.title);
    setMeta("name", "twitter:description", page.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (page.noindex) canonical?.remove();
    else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    }

    document.getElementById("seo-jsonld")?.remove();
    if (page.jsonLd.length) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "seo-jsonld";
      script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": page.jsonLd });
      document.head.appendChild(script);
    }
  }, [pathname]);

  return null;
}
