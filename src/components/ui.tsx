import { motion } from "framer-motion";
import { useState, type MouseEventHandler, type ReactNode } from "react";
import { needsFdaNote, type Product } from "../data/content";

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

/**
 * Optimum Wellness logo, cut from the client's supplied artwork (brief section 6): the shield and the
 * OptimumWellness wordmark only. "Certified Dr. Care" and the category line are deliberately left off.
 * `horizontal` = shield beside the wordmark (header). `stacked` = shield above the wordmark (preloader, footer).
 * Gold shield everywhere: cream name on dark backgrounds, dark brown name on light ones (scripts/recolor-gold.py).
 * TODO: swap for the client's original SVG files and horizontal lockup when they arrive.
 */
export function Logo({
  onDark = false,
  layout = "horizontal",
  className = "h-7",
}: {
  onDark?: boolean;
  layout?: "horizontal" | "stacked";
  className?: string;
  animate?: boolean;
}) {
  if (layout === "stacked") {
    return (
      <span role="img" aria-label="Optimum Wellness" className={`inline-flex flex-col items-center gap-[12%] ${className}`}>
        <img src={onDark ? "/brand/shield-dark.webp" : "/brand/shield.webp"} alt="" className="h-[62%] w-auto" draggable={false} />
        <img src={onDark ? "/brand/wordmark-white.webp" : "/brand/wordmark.webp"} alt="" className="h-[26%] w-auto" draggable={false} />
      </span>
    );
  }
  return (
    <img
      src={onDark ? "/brand/logo-horizontal-white.webp" : "/brand/logo-horizontal.webp"}
      alt="Optimum Wellness"
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

const variants = {
  lime: "bg-lime text-navy hover:bg-cloud hover:text-navy",
  navy: "bg-navy text-cloud hover:bg-lime hover:text-navy",
  light: "bg-cloud text-navy hover:bg-lime hover:text-navy",
  outline: "border border-navy/25 bg-transparent text-navy hover:border-navy hover:bg-navy hover:text-cloud",
  "outline-light": "border border-cloud/40 bg-cloud/5 text-cloud backdrop-blur-md hover:border-cloud hover:bg-cloud hover:text-navy",
};

type ButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: keyof typeof variants;
  size?: "sm" | "md";
  arrow?: boolean;
  external?: boolean;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

/** Pill button in Inter caps whose label rolls upward on hover. */
export function Button({ children, href = "#", variant = "navy", size = "md", arrow = true, external, className = "", onClick }: ButtonProps) {
  const pad = size === "sm" ? "h-10 px-4 text-[12px]" : "h-12 px-7 text-[13px]";
  const ext = external ?? /^https?:/.test(href);
  return (
    <a
      href={href}
      onClick={onClick}
      {...(ext ? { target: "_blank", rel: "noopener" } : {})}
      className={`group relative inline-flex shrink-0 items-center gap-3 overflow-hidden whitespace-nowrap rounded-full font-label font-medium uppercase tracking-[0.07em] transition-colors duration-500 ease-expo ${pad} ${variants[variant]} ${className}`}
    >
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">{children}</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0">
          {children}
        </span>
      </span>
      {arrow && <Arrow className="h-3 w-3 transition-transform duration-500 ease-expo group-hover:translate-x-1" />}
    </a>
  );
}

export function Arrow({ className = "", direction = "right" }: { className?: string; direction?: "right" | "left" | "up-right" | "down" }) {
  const rotate = direction === "left" ? "rotate-180" : direction === "up-right" ? "-rotate-45" : direction === "down" ? "rotate-90" : "";
  return (
    <svg viewBox="0 0 12 12" fill="none" className={`${rotate} ${className}`} aria-hidden>
      <path d="M1 6h10M6.5 1.5 11 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Eyebrow: a small drawn icon + sentence-case label                   */
/* ------------------------------------------------------------------ */

// One mark for every eyebrow on the site: the four-point spark is part of the brand identity.
const SPARK = "M12 2.5c.6 5.2 4.3 8.9 9.5 9.5-5.2.6-8.9 4.3-9.5 9.5-.6-5.2-4.3-8.9-9.5-9.5 5.2-.6 8.9-4.3 9.5-9.5Z";

export function Eyebrow({
  children,
  onDark = false,
  className = "",
}: {
  children: ReactNode;
  onDark?: boolean;
  className?: string;
}) {
  const iconColor = onDark ? "text-lime" : "text-cobalt";
  return (
    <span
      className={`inline-flex items-center gap-2.5 text-[14px] font-medium tracking-[-0.005em] ${onDark ? "text-cloud" : "text-navy"} ${className}`}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className={`h-[15px] w-[15px] shrink-0 ${iconColor}`}
        aria-hidden
        initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
        whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <path d={SPARK} fill="currentColor" />
      </motion.svg>
      <span>{children}</span>
    </span>
  );
}

/** Not FDA-approved statement, word for word, beside every compounded product (brief, compliance item 4). */
export const FDA_NOTE =
  "Compounded medications are not FDA-approved. The FDA does not evaluate compounded medications for safety, effectiveness, or quality. They are not a generic version of, or a substitute for, any brand-name product.";

/**
 * The Not FDA-approved statement for one product, placed beside its price and Start treatment button.
 * Products with both commercial and compounded forms say which forms are compounded first.
 */
export function FdaNote({ product, onDark = true, className = "" }: { product: Product; onDark?: boolean; className?: string }) {
  if (!needsFdaNote(product)) return null;
  return (
    <p className={`text-[12px] leading-snug ${onDark ? "text-cloud/65" : "text-ink/65"} ${className}`}>
      {product.compoundedForms && <span className={onDark ? "text-cloud/85" : "text-ink/80"}>{product.compoundedForms} </span>}
      {FDA_NOTE}
    </p>
  );
}

/** Price, once the client confirms it. Renders nothing while pricing is pending. */
export function Price({ product, onDark = true, className = "" }: { product: Product; onDark?: boolean; className?: string }) {
  if (!product.price) return null;
  return <p className={`text-[15px] font-medium ${onDark ? "text-cloud" : "text-navy"} ${className}`}>{product.price}</p>;
}

/**
 * Product card status tag (top left): "Compounded" or "Prescription".
 * Products with both commercial and compounded forms read "Prescription" and say which forms are compounded in the tooltip.
 */
export function StatusTag({ product, onDark = true }: { product: Product; onDark?: boolean }) {
  const compounded = product.compounded;
  const tone = compounded
    ? onDark
      ? "border-white/30 bg-white/15 text-white"
      : "border-cobalt/25 bg-cloud/90 text-[#7A5A26]"
    : onDark
      ? "border-cloud/25 bg-cloud/10 text-cloud"
      : "border-navy/15 bg-navy/[0.04] text-navy";
  return <span className={`rounded-full border px-3 py-1 text-[12.5px] font-medium ${tone}`}>{compounded ? "Compounded" : "Prescription"}</span>;
}

/**
 * Safety info icon (top right of a product card). Hover, focus or tap opens a tooltip with the full Not FDA-approved
 * statement (and which forms are compounded, where that varies). Products with no compounded form say so plainly.
 */
export function InfoTip({ product, onDark = true, align = "right" }: { product: Product; onDark?: boolean; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const id = `tip-${product.slug}`;
  const text = needsFdaNote(product)
    ? `${product.compoundedForms ? product.compoundedForms + " " : ""}${FDA_NOTE}`
    : "Prescription only. A licensed provider decides whether treatment is clinically appropriate. Individual results vary.";
  return (
    <span className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={`Safety information for ${product.name}`}
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={`grid h-8 w-8 place-items-center rounded-full border transition-colors duration-500 ${
          onDark ? "border-cloud/25 text-cloud/80 hover:border-cloud hover:bg-cloud hover:text-navy" : "border-navy/15 text-navy/70 hover:border-navy hover:bg-navy hover:text-cloud"
        } ${open ? (onDark ? "!border-cloud !bg-cloud !text-navy" : "!border-navy !bg-navy !text-cloud") : ""}`}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="8" cy="8" r="6.4" />
          <path d="M8 7.2v4M8 4.9v.1" strokeLinecap="round" />
        </svg>
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute ${align === "left" ? "-left-24" : "right-0"} top-[calc(100%+8px)] z-30 w-[min(17.5rem,calc(100vw-4rem))] rounded-[14px] bg-white p-4 text-left text-[12.5px] leading-relaxed text-ink/80 shadow-[0_24px_50px_-18px_rgba(29,24,20,0.55)] ring-1 ring-navy/10 transition-all duration-300 ease-expo ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-cobalt">Safety information</span>
        {text}
      </span>
    </span>
  );
}

/** Three or four words under a compounded product's buttons; the full statement is in the InfoTip. */
export function FdaShort({ product, onDark = true, className = "" }: { product: Product; onDark?: boolean; className?: string }) {
  if (!needsFdaNote(product)) return null;
  return (
    <p className={`text-[12px] ${onDark ? "text-cloud/60" : "text-ink/55"} ${className}`}>
      {product.compounded ? "Compounded medications are not FDA-approved." : "Compounded forms are not FDA-approved."}
    </p>
  );
}
