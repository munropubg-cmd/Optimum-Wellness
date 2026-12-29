import type { Product } from "../data/content";

/**
 * Product visuals. Vials and labels show only the medication name, "Compounded" where it applies,
 * and "Rx only": no Optimum Wellness name, logo or website (brief, compliance item 7).
 */
export function ProductArt({ product, className = "" }: { product: Product; className?: string }) {
  if (LABELLED.has(product.slug)) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img
          src={`/images/products/labelled/${product.slug}.webp`}
          alt={`${product.name} packaging`}
          className="h-full w-full select-none object-contain"
          draggable={false}
          loading="lazy"
        />
      </div>
    );
  }
  if (product.visual in PHOTOS) return <PhotoProduct product={product} className={className} />;
  return <LabelledVial product={product} className={className} />;
}

/** Packshots with labels typeset by scripts/label-products.py (one square, transparent webp per product). */
const LABELLED = new Set([
  "compounded-semaglutide", "compounded-tirzepatide", "compounded-sermorelin", "compounded-nad", "compounded-glutathione",
  "compounded-bpc-157", "compounded-mots-c", "testosterone-therapy",
  "estradiol", "progesterone", "biest", "finasteride", "minoxidil", "finasteride-minoxidil",
  "tretinoin", "tretinoin-hyaluronate", "azelaic-acid-niacinamide", "sildenafil", "tadalafil", "compounded-pt-141",
]);

const VIALS = { liquid: "/images/products/vial-liquid.webp", tablet: "/images/products/vial-tablet.webp" };

/** Photographed navy vial with a blank label; the label text is typeset on top. */
function LabelledVial({ product, className }: { product: Product; className: string }) {
  const src = VIALS[product.visual === "tablet" ? "tablet" : "liquid"];
  const name = product.name.replace(/^Compounded /, "");
  const size = name.length > 20 ? "text-[3.4cqw]" : name.length > 10 ? "text-[4.6cqw]" : "text-[5.6cqw]";
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div role="img" aria-label={`${product.name} vial`} className="relative aspect-square h-full max-w-full [container-type:inline-size]">
        <img src={src} alt="" className="absolute inset-0 h-full w-full select-none" draggable={false} loading="lazy" />
        <div aria-hidden className="absolute inset-x-[30%] top-[52%] flex flex-col items-center text-center font-sans text-white">
          <span className="text-[2.7cqw] uppercase tracking-[0.14em] text-white/70">{product.compounded ? "Compounded" : "Prescription"}</span>
          <span className={`mt-[1.4cqw] leading-[1.05] tracking-[-0.02em] ${size}`}>{name}</span>
          <span className="mt-[2.2cqw] h-[0.35cqw] w-[9cqw] bg-lime" />
        </div>
        <span aria-hidden className="absolute inset-x-[30%] top-[84.5%] text-center font-sans text-[2.6cqw] tracking-[0.06em] text-white/60">
          Rx only
        </span>
      </div>
    </div>
  );
}

/** Photographed packs with blank labels (cut out from magenta-screen renders); the label text is typeset on top. */
type PhotoVisual = "cream" | "gel" | "foam" | "spray" | "patch";
/** `label` is the blank label area in % of the square image; `k` scales the type to fit it. */
const PHOTOS: Record<PhotoVisual, { src: string; noun: string; k: number; label: { top: number; bottom: number; left: number; right: number } }> = {
  cream: { src: "/images/products/jar.webp", noun: "jar", k: 1.3, label: { top: 43, bottom: 25.3, left: 8.5, right: 8.6 } },
  gel: { src: "/images/products/tube.webp", noun: "tube", k: 1.05, label: { top: 24.7, bottom: 36.8, left: 33.8, right: 33.8 } },
  foam: { src: "/images/products/foam.webp", noun: "bottle", k: 1, label: { top: 45, bottom: 13.2, left: 35.3, right: 35.2 } },
  spray: { src: "/images/products/spray.webp", noun: "bottle", k: 0.85, label: { top: 56.9, bottom: 14.1, left: 37.6, right: 37.6 } },
  patch: { src: "/images/products/patch.webp", noun: "carton", k: 1.15, label: { top: 20.5, bottom: 32.7, left: 23.9, right: 33.7 } },
};

/** "Tretinoin Gel" reads as "Tretinoin" over "Gel"; longer names stay whole. */
function splitName(name: string) {
  const clean = name.replace(/^(Compounded|Topical) /, "");
  const m = clean.match(/^(\S+) (Nasal Spray|Cream|Gel|Foam|Patch)$/);
  return m ? { main: m[1], sub: m[2] } : { main: clean, sub: "" };
}

function PhotoProduct({ product, className }: { product: Product; className: string }) {
  const photo = PHOTOS[product.visual as PhotoVisual];
  const { main, sub } = splitName(product.name);
  const l = photo.label;
  const fs = (cqw: number) => ({ fontSize: `${cqw * photo.k}cqw` });
  const nameSize = main.length > 12 ? 3.6 : main.length > 8 ? 4.2 : 5;
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div role="img" aria-label={`${product.name} ${photo.noun}`} className="relative aspect-square h-full max-w-full [container-type:inline-size]">
        <img src={photo.src} alt="" className="absolute inset-0 h-full w-full select-none" draggable={false} loading="lazy" />
        <div
          aria-hidden
          className="absolute flex flex-col items-center justify-center text-center font-sans text-white"
          style={{ top: `${l.top}%`, bottom: `${l.bottom}%`, left: `${l.left}%`, right: `${l.right}%` }}
        >
          <span className="uppercase tracking-[0.14em] text-white/70" style={fs(2)}>{product.compounded ? "Compounded" : "Prescription"}</span>
          <span className="mt-[1.2cqw] text-balance leading-[1.05] tracking-[-0.02em]" style={fs(nameSize)}>{main}</span>
          {sub && <span className="mt-[0.6cqw] text-white/80" style={fs(2.4)}>{sub}</span>}
          <span className="mt-[1.8cqw] h-[0.35cqw] w-[8cqw] bg-lime" />
          <span className="mt-[2.4cqw] tracking-[0.06em] text-white/60" style={fs(1.9)}>Rx only</span>
        </div>
      </div>
    </div>
  );
}
