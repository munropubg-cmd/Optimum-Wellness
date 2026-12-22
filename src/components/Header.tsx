import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { brand, links, navLinks } from "../data/content";
import { ease } from "../lib/motion";
import { openStart } from "../lib/start";
import { Button, Logo } from "./ui";

/** Left of the logo: the site's main links. Right: contact, the patient portal (brief: Patient Portal in the header) and the button. */
// Contact stays in the footer and the phone menu, which keeps the bar compact.
const leftLinks = navLinks.filter((l) => l.label !== "Contact");
const rightLinks = [{ label: "Patient Portal", href: links.patientPortal }];
const headerLinks = [...leftLinks, { label: "Contact", href: "/contact" }, ...rightLinks];

/**
 * Header, fully rounded to match the site's pill buttons. At the top of the home page it is a plain, transparent bar
 * (same width as the capsule). As soon as the page scrolls, or on any inner page, it becomes a dark-glass capsule.
 * Links split either side of a centred logo for a symmetrical bar; the button closes the right side.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  // Plain bar at the very top of the home page; outline button there, so the hero's white button leads.
  const plain = pathname === "/" && !scrolled && !open;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.3 }}
        className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-5"
      >
        <div
          className={`relative pointer-events-auto grid h-[60px] w-full max-w-[1180px] grid-cols-[1fr_auto_1fr] items-center overflow-hidden rounded-full border pl-2 pr-2 text-cloud transition-[background-color,border-color,box-shadow,backdrop-filter] duration-700 ease-expo md:h-[64px] md:pl-3 md:pr-2.5 ${
            open
              ? "border-transparent bg-navy"
              : plain
                ? "border-transparent bg-transparent shadow-none"
                : "border-white/[0.14] bg-[linear-gradient(180deg,rgba(20,50,82,0.82)_0%,rgba(13,42,71,0.76)_100%)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-[28px] backdrop-saturate-[1.8]"
          }`}
        >
          <span aria-hidden className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent transition-opacity duration-700 ${plain ? "opacity-0" : "opacity-100"}`} />
          {/* Left: menu on phones, links from tablet-wide up */}
          <div className="flex items-center justify-self-start">
            <button
              className="grid h-[42px] w-[42px] place-items-center rounded-full border border-white/20 lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              <span className="relative block h-2.5 w-4">
                <span className={`absolute left-0 top-0 h-px w-4 bg-current transition-transform duration-500 ease-expo ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-px w-4 bg-current transition-transform duration-500 ease-expo ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </span>
            </button>
            <nav className="hidden items-center lg:flex" aria-label="Primary">
              {leftLinks.map((l) => (
                <NavLink key={l.href} href={l.href} label={l.label} />
              ))}
            </nav>
          </div>

          <Link to="/" className="justify-self-center px-2" aria-label="Optimum Wellness home">
            {/* All white over the hero; the client's colour shield once the bar turns to glass. Both are stacked and crossfade. */}
            <span className="relative block">
              <Logo onDark className={`h-[26px] max-w-none transition-opacity duration-700 md:h-[32px] ${plain ? "opacity-0" : "opacity-100"}`} />
              <Logo onDark mono className={`absolute inset-0 h-[26px] max-w-none transition-opacity duration-700 md:h-[32px] ${plain ? "opacity-100" : "opacity-0"}`} />
            </span>
          </Link>

          <div className="flex items-center gap-1 justify-self-end">
            <nav className="hidden items-center lg:flex" aria-label="Secondary">
              {rightLinks.map((l) => (
                <NavLink key={l.href} href={l.href} label={l.label} />
              ))}
            </nav>
            <Button
              href="#start"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                openStart();
              }}
              variant={plain ? "outline-light" : "lime"}
              size="sm"
              arrow={false}
              className={`ml-1 !h-[42px] !px-4 md:!h-[46px] md:!px-5 ${plain ? "!border-white/45 !bg-transparent hover:!bg-white hover:!text-navy" : "!border !border-transparent"}`}
            >
              <span className="hidden sm:inline">See if I qualify</span>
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
              {[...headerLinks, { label: "Order Labs", href: links.labOrder }].map((l, i) => (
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-col gap-2 text-[14px] sm:flex-row sm:items-center sm:justify-between">
              <a href={brand.phoneHref} className="link-underline w-fit">
                {brand.phone}
              </a>
              <a href={`mailto:${brand.supportEmail}`} className="link-underline w-fit">
                {brand.supportEmail}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className="rounded-full px-3.5 py-2 text-[14px] font-medium tracking-[-0.01em] text-cloud/85 transition-colors duration-500 hover:bg-white/10 hover:text-cloud"
    >
      {label}
    </a>
  );
}
