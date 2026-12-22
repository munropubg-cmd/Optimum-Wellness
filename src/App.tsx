import { AnimatePresence, MotionConfig } from "framer-motion";
import { useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Preloader } from "./components/Preloader";
import { StartOverlay } from "./components/StartOverlay";
import { legalDocs } from "./data/legal";
import { initSmoothScroll, refreshScroll, scrollToTarget, scrollToTop } from "./lib/smooth";
import { ContactPage } from "./pages/ContactPage";
import { FaqPage } from "./pages/FaqPage";
import { Home } from "./pages/Home";
import { LegalPage } from "./pages/LegalPage";
import { NotFound } from "./pages/NotFound";
import { ProductPage } from "./pages/ProductPage";
import { SeoManager } from "./seo/SeoManager";

/** New page → start at the top, or at the section named in the hash (e.g. /#hair-loss from an inner page). */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      refreshScroll();
      scrollToTop();
      return;
    }
    const id = window.setTimeout(() => {
      refreshScroll();
      scrollToTarget(hash);
    }, 120);
    return () => window.clearTimeout(id);
  }, [pathname, hash]);

  return null;
}

/**
 * Plain <a href="/…"> links anywhere on the site are routed client-side, so content can use ordinary
 * links (also handy for Lovable edits). Same-page hashes glide; other pages route without a reload.
 */
function LinkRouter() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("/")) return;
      e.preventDefault();
      const [path, hash] = href.split("#");
      const target = path || "/";
      if (target === pathname && hash) scrollToTarget(`#${hash}`);
      else navigate(hash ? `${target}#${hash}` : target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate, pathname]);

  return null;
}

const SEEN = "ow:preloaded";

export default function App() {
  useEffect(() => initSmoothScroll(), []);
  // The opening screen plays once per visit (per browser tab session).
  const [loading, setLoading] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN);
    } catch {
      return false;
    }
  });
  const finish = () => {
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      /* private mode: just skip remembering */
    }
    setLoading(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      {(
        <>
          <ScrollManager />
          <SeoManager />
          <LinkRouter />
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/treatments/:slug" element={<ProductPage />} />
            {legalDocs.map((doc) => (
              <Route key={doc.slug} path={`/${doc.slug}`} element={<LegalPage doc={doc} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
          <StartOverlay />
        </>
      )}
      <AnimatePresence>{loading && <Preloader key="preloader" onDone={finish} />}</AnimatePresence>
      <div className="grain" aria-hidden />
    </MotionConfig>
  );
}
