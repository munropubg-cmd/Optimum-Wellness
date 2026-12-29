import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { brand, links, navLinks } from "../data/content";
import { ease } from "../lib/motion";
import { openStart } from "../lib/start";
import { Button, Logo } from "./ui";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // Only the home page opens on a dark hero; every other page gets the solid bar from the start.
  const solid = scrolled || pathname !== "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const light = !solid && !open;

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.3 }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-700 ease-expo ${light ? "text-cloud" : "text-navy"} ${
          solid && !open ? "border-b border-navy/[0.06] bg-cloud/80 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="relative grid h-[72px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center md:h-[84px] px-site">
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="link-underline text-[14.5px] font-medium tracking-[-0.01em]">
                {l.label}
              </a>
            ))}
          </nav>

          <button
            className="flex items-center gap-3 justify-self-start text-[14px] font-medium lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-500 ease-expo ${open ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px w-6 bg-current transition-transform duration-500 ease-expo ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
            <span className="hidden sm:inline">{open ? "Close" : "Menu"}</span>
          </button>

          <Link to="/" className="justify-self-center" aria-label="Optimum Wellness home">
            <Logo onDark={light} className="h-[22px] max-w-none sm:h-[26px] md:h-[32px]" />
          </Link>

          <div className="flex items-center gap-6 justify-self-end">
            <a href={links.patientPortal} target="_blank" rel="noopener" className="link-underline hidden whitespace-nowrap text-[14.5px] font-medium tracking-[-0.01em] lg:inline">
              Patient Portal
            </a>
            <Button
              href="#start"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                openStart();
              }}
              variant="lime"
              size="sm"
              className="max-sm:!px-4 max-sm:[&>svg]:hidden"
            >
              <span className="hidden sm:inline">Start treatment</span>
              <span className="sm:hidden">Start</span>
            </Button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-cloud pb-10 pt-28 text-navy px-site"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.9, ease }}
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {[...navLinks, { label: "Patient Portal", href: links.patientPortal }, { label: "Order Labs", href: links.labOrder }].map((l, i) => (
                <span key={l.href} className="overflow-hidden">
                  <motion.a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                    className="block text-[clamp(2.4rem,10vw,4.2rem)] leading-[1.12] tracking-[-0.045em]"
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "110%" }}
                    transition={{ duration: 0.9, ease, delay: 0.15 + i * 0.07 }}
                  >
                    {l.label}
                  </motion.a>
                </span>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex items-center justify-between text-[14px]">
              <span className="text-slate">{brand.tagline}</span>
              <a href={`mailto:${brand.supportEmail}`} className="link-underline">
                {brand.supportEmail}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
