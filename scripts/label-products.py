"""
Typesets pharmacy-style labels onto the blank packshots in public/images/products/raw/
and writes one square, transparent webp per product to public/images/products/labelled/<slug>.webp.

Labels carry only: Compounded / Prescription, the medication name, what it is, the form,
"Rx only" and a decorative barcode. No Optimum Wellness name, logo or website (brief, item 7),
and no strengths or volumes (those are set by the prescriber).

Run from site/:  python -I scripts/label-products.py [slug ...]
"""
import hashlib, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "public/images/products/raw"
OUT = ROOT / "public/images/products/labelled"
FONTS = pathlib.Path("C:/Windows/Fonts")
F_REG, F_SEMI, F_BOLD = FONTS / "segoeui.ttf", FONTS / "seguisb.ttf", FONTS / "segoeuib.ttf"

WHITE = (255, 255, 255)
MINT = (143, 211, 201)   # brand sky
TEAL = (42, 157, 143)    # brand lime / teal
NAVY = (13, 42, 71)
SLATE = (74, 85, 104)

# Label area of each blank pack, in source pixels: (left, top, right, bottom), and the ink set.
PACKS = {
    "vial":    dict(box=(170, 715, 765, 1430), ink="light", k=1.00),
    "bottle":  dict(box=(205, 560, 820, 1250), ink="light", k=1.00),
    "dropper": dict(box=(215, 760, 805, 1300), ink="light", k=0.92),
    "nasal":   dict(box=(278, 765, 552, 1330), ink="light", k=0.72),
    "pump":    dict(box=(356, 470, 666, 1360), ink="light", k=0.78),
    "tube":    dict(box=(285, 330, 760, 1010), ink="light", k=0.92),
    "jar":     dict(box=(260, 432, 1280, 880), ink="light", k=1.05, wide=True),
    "blister": dict(box=(150, 105, 870, 375), ink="light", k=0.95, strip=True),
    "box-a":   dict(box=(262, 360, 710, 1240), ink="dark", k=0.86),
    "box-b":   dict(box=(262, 360, 710, 1240), ink="dark", k=0.86),
}

# slug: (pack, name lines, what it is, form line, compounded on this pack)
PRODUCTS = {
    "compounded-semaglutide": ("vial", ["Semaglutide"], "GLP-1 receptor agonist", "Injectable vial", True),
    "compounded-tirzepatide": ("vial", ["Tirzepatide"], "Dual GIP / GLP-1 agonist", "Injectable vial", True),
    "compounded-sermorelin": ("vial", ["Sermorelin"], "GHRH analog peptide", "Injectable vial", True),
    "compounded-nad": ("nasal", ["NAD+"], "Coenzyme formulation", "Nasal spray", True),
    "compounded-glutathione": ("box-a", ["Glutathione"], "Tripeptide formulation", "Troches", True),
    "compounded-bpc-157": ("vial", ["BPC-157"], "", "", True),
    "compounded-mots-c": ("vial", ["MOTS-c"], "", "", True),
    "testosterone-therapy": ("vial", ["Testosterone"], "", "", False),
    "estradiol": ("blister", ["Estradiol"], "Estrogen hormone", "Oral tablets", False),
    "progesterone": ("jar", ["Progesterone"], "Progesterone hormone", "Topical cream", True),
    "biest": ("pump", ["BIEST", "20:80"], "Estriol and estradiol", "Topical cream", True),
    "finasteride": ("dropper", ["Finasteride"], "5-alpha reductase inhibitor", "Topical drops", True),
    "minoxidil": ("bottle", ["Minoxidil"], "Oral vasodilator", "Oral tablets", False),
    "finasteride-minoxidil": ("box-b", ["Finasteride", "Minoxidil"], "Two-ingredient formula", "Capsules", True),
    "tretinoin": ("tube", ["Tretinoin"], "Topical retinoid", "Topical cream", True),
    "tretinoin-hyaluronate": ("jar", ["Tretinoin", "Hyaluronate"], "Retinoid and hyaluronate", "Topical cream", True),
    "azelaic-acid-niacinamide": ("pump", ["Azelaic Acid", "Niacinamide"], "Two-ingredient cream", "Topical cream", True),
    "sildenafil": ("blister", ["Sildenafil"], "PDE5 inhibitor", "Oral tablets", False),
    "tadalafil": ("bottle", ["Tadalafil"], "PDE5 inhibitor", "Oral tablets", False),
    "compounded-pt-141": ("vial", ["PT-141"], "Melanocortin receptor agonist", "Injectable vial", True),
}


def font(path, size):
    return ImageFont.truetype(str(path), max(8, int(size)))


def fit(draw, text, path, size, width, tracking=0.0):
    """Largest font up to `size` whose text fits `width`."""
    while size > 8:
        f = font(path, size)
        if text_w(draw, text, f, tracking) <= width:
            return f
        size -= 1
    return font(path, 8)


def text_w(draw, text, f, tracking=0.0):
    if not tracking:
        return draw.textlength(text, font=f)
    return sum(draw.textlength(c, font=f) for c in text) + tracking * f.size * (len(text) - 1)


def put(draw, xy, text, f, fill, tracking=0.0, anchor_center=None):
    x, y = xy
    if anchor_center is not None:
        x = anchor_center - text_w(draw, text, f, tracking) / 2
    if not tracking:
        draw.text((x, y), text, font=f, fill=fill)
        return
    for c in text:
        draw.text((x, y), c, font=f, fill=fill)
        x += draw.textlength(c, font=f) + tracking * f.size


def barcode(draw, x, y, w, h, seed, fill):
    bits = hashlib.sha1(seed.encode()).digest() * 4
    cx, i = x, 0
    while cx < x + w:
        bw = 1 + bits[i] % 3
        if i % 2 == 0:
            draw.rectangle([cx, y, min(cx + bw - 1, x + w), y + h], fill=fill)
        cx += bw + 1
        i += 1


def label(slug):
    pack, lines, what, form, comp = PRODUCTS[slug]
    p = PACKS[pack]
    base = Image.open(RAW / f"{pack}.webp").convert("RGBA")
    ink = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ink)
    l, t, r, b = p["box"]
    W, H = r - l, b - t
    k = p["k"]
    cx = (l + r) / 2
    light = p["ink"] == "light"
    main = (*WHITE, 246) if light else (*NAVY, 255)
    soft = (*WHITE, 168) if light else (*SLATE, 235)
    accent = (*MINT, 255) if light else (*TEAL, 255)
    eyebrow = "COMPOUNDED" if comp else "PRESCRIPTION"

    if p.get("strip"):
        # Blister: a single compact header above the teal line.
        f_e = font(F_SEMI, 22 * k)
        put(d, (l, t + 18), eyebrow, f_e, accent, tracking=0.22)
        f_n = fit(d, lines[0], F_SEMI, 84 * k, W * 0.62)
        d.text((l, t + 52), lines[0], font=f_n, fill=main)
        f_s = font(F_REG, 26 * k)
        d.text((l, t + 52 + f_n.size * 1.12), f"{what}  ·  {form}", font=f_s, fill=soft)
        f_rx = font(F_BOLD, 26 * k)
        put(d, (r - text_w(d, "Rx only", f_rx), t + 18), "Rx only", f_rx, main)
        barcode(d, r - 150, t + H - 70, 150, 46, slug, soft)
    elif p.get("wide"):
        # Jar: name left, details right, divided by a thin rule.
        f_e = font(F_SEMI, 24 * k)
        put(d, (l, t + 40), eyebrow, f_e, accent, tracking=0.22)
        y = t + 86
        for ln in lines:
            f_n = fit(d, ln, F_SEMI, 92 * k, W * 0.55)
            d.text((l, y), ln, font=f_n, fill=main)
            y += f_n.size * 1.08
        d.rectangle([l, y + 22, l + 90, y + 26], fill=accent)
        f_s = font(F_REG, 30 * k)
        d.text((l, y + 46), what, font=f_s, fill=soft)
        dx = l + W * 0.70
        d.line([dx - 40, t + 50, dx - 40, b - 60], fill=soft, width=2)
        f_f = font(F_SEMI, 30 * k)
        d.text((dx, t + 50), form, font=f_f, fill=main)
        f_rx = font(F_BOLD, 34 * k)
        d.text((dx, t + 100), "Rx only", font=f_rx, fill=main)
        d.text((dx, t + 150), "Use only as directed", font=font(F_REG, 24 * k), fill=soft)
        barcode(d, int(dx), b - 120, 230, 56, slug, soft)
    else:
        # Upright packs: centred stack.
        pad = W * 0.06
        y = t + H * 0.11
        f_e = fit(d, eyebrow, F_SEMI, 26 * k, W - 2 * pad, tracking=0.24)
        put(d, (0, y), eyebrow, f_e, accent, tracking=0.24, anchor_center=cx)
        y += f_e.size * 2.0
        for ln in lines:
            f_n = fit(d, ln, F_SEMI, 104 * k, W - 2 * pad)
            put(d, (0, y), ln, f_n, main, anchor_center=cx)
            y += f_n.size * 1.12
        y += 34 * k
        d.rectangle([cx - 40 * k, y, cx + 40 * k, y + 5 * k], fill=accent)
        y += 30 * k
        f_s = fit(d, what, F_REG, 30 * k, W - 2 * pad)
        put(d, (0, y), what, f_s, soft, anchor_center=cx)
        # Footer: form, Rx only, barcode
        f_f = fit(d, form.upper(), F_SEMI, 24 * k, W - 2 * pad, tracking=0.16)
        f_rx = font(F_BOLD, 30 * k)
        bh = 52 * k
        yb = b - H * 0.05 - bh
        barcode(d, int(cx - 75 * k), int(yb), int(150 * k), int(bh), slug, soft)
        yr = yb - f_rx.size * 1.6
        put(d, (0, yr), "Rx only", f_rx, main, anchor_center=cx)
        yf = yr - f_f.size * 1.9
        put(d, (0, yf), form.upper(), f_f, main, tracking=0.16, anchor_center=cx)
        d.line([l + pad, yf - 22 * k, r - pad, yf - 22 * k], fill=soft, width=max(1, int(2 * k)))

    # Ink only where the pack is opaque, so nothing spills past its edge.
    alpha = Image.composite(ink.getchannel("A"), Image.new("L", base.size, 0), base.getchannel("A").point(lambda v: 255 if v > 200 else 0))
    ink.putalpha(alpha)
    out = Image.alpha_composite(base, ink)

    # Square, transparent canvas with the pack centred at a consistent size.
    bbox = out.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    out = out.crop(bbox)
    S, M = 1200, 0.90
    sc = min(S * M / out.width, S * M / out.height)
    out = out.resize((round(out.width * sc), round(out.height * sc)), Image.LANCZOS)
    canvas = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    canvas.alpha_composite(out, ((S - out.width) // 2, (S - out.height) // 2))
    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / f"{slug}.webp", quality=90, method=6)
    print("labelled", slug)


if __name__ == "__main__":
    for s in sys.argv[1:] or PRODUCTS:
        label(s)
