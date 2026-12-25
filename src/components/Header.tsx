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

type Tone = "dark" | "light";
const BAR_MIDDLE = 36;

/**
 * Header: one full-width bar at every scroll position; it never changes size. Its content lines up with the site's
 * own gutters (max 1600px). At the top of a page the bar is clear; once the page scrolls it becomes frosted glass.
 * Text and glass follow the section underneath: sections marked data-tone="dark" get smoked glass with white text,
 * everything else gets white glass with navy text.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const [under, setUnder] = useState<Tone>(pathname === "/" ? "dark" : "light");
  const tone: Tone = open ? "light" : under;
  const dark = tone === "dark";
  const clear = !scrolled || open;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      let next: Tone = "light";
      // Later matches win, so a light band inside a dark footer is read correctly.
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= BAR_MIDDLE && r.bottom > BAR_MIDDLE) next = el.dataset.tone as Tone;
      });
      setUnder(next);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    const late = window.setTimeout(read, 250); // after a route change has settled
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.clearTimeout(late);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.3 }}
        className="fixed inset-x-0 top-0 z-50"
      >
        {/* The glass is its own layer, so it can fade in without moving or resizing the bar */}
        <span
          aria-hidden
          className={`absolute inset-0 border-b backdrop-blur-[22px] backdrop-saturate-150 transition-[opacity,background-color,border-color] duration-300 ease-expo ${
            clear ? "opacity-0" : "opacity-100"
          } ${dark ? "border-white/10 bg-black/25" : "border-navy/[0.07] bg-white/65"}`}
        />
        <div
          className={`relative grid h-[66px] grid-cols-[1fr_auto_1fr] items-center px-site md:h-[76px] ${dark ? "text-white" : "text-navy"}`}
        >
          {/* Left: menu on phones, links from tablet-wide up */}
          <div className="flex items-center justify-self-start">
            <button
              className={`grid h-[42px] w-[42px] place-items-center rounded-full border transition-colors duration-500 lg:hidden ${dark ? "border-white/30" : "border-navy/20"}`}
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              <span className="relative block h-2.5 w-4">
                <span className={`absolute left-0 top-0 h-px w-4 bg-current transition-transform duration-500 ease-expo ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-px w-4 bg-current transition-transform duration-500 ease-expo ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </span>
            </button>
            <nav className="-ml-3.5 hidden items-center lg:flex" aria-label="Primary">
              {leftLinks.map((l) => (
                <NavLink key={l.href} href={l.href} label={l.label} dark={dark} />
              ))}
            </nav>
          </div>

          <Link to="/" className="justify-self-center px-2" aria-label="Optimum Wellness home">
            {/* All white on dark sections, the client's colour logo on light ones. Both are stacked and crossfade. */}
            <span className="relative block">
              <Logo className={`h-[26px] max-w-none transition-opacity duration-300 md:h-[32px] ${dark ? "opacity-0" : "opacity-100"}`} />
              <Logo onDark mono className={`absolute inset-0 h-[26px] max-w-none transition-opacity duration-300 md:h-[32px] ${dark ? "opacity-100" : "opacity-0"}`} />
            </span>
          </Link>

          <div className="flex items-center gap-1 justify-self-end">
            <nav className="hidden items-center lg:flex" aria-label="Secondary">
              {rightLinks.map((l) => (
                <NavLink key={l.href} href={l.href} label={l.label} dark={dark} />
              ))}
            </nav>
            <Button
              href="#start"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                openStart();
              }}
              variant={dark && !scrolled ? "outline-light" : "lime"}
              size="sm"
              arrow={false}
              className={`ml-1 !h-[42px] !px-4 md:!h-[46px] md:!px-5 ${dark && !scrolled ? "!border-white/45 !bg-transparent hover:!bg-white hover:!text-navy" : "!border !border-transparent hover:!bg-navy hover:!text-white"}`}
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

function NavLink({ href, label, dark }: { href: string; label: string; dark: boolean }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={`rounded-full px-3.5 py-2 text-[14.5px] font-medium tracking-[-0.01em] transition-colors duration-300 ${dark ? "text-white hover:bg-white/15" : "text-navy hover:bg-navy/[0.06]"}`}
    >
      {label}
    </a>
  );
}
