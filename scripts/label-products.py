"""
Product packs in the client's palette (final revision round, December 30, 2026, section 5): dark amber glass, gold or cream
caps, cream labels with dark brown text. The label carries only the medication name, plus "Compounded" where it applies.
No brand name, logo or other wording.

Reads the blank packshots in public/images/products/raw/ and writes one square, transparent webp per product to
public/images/products/labelled/<slug>.webp.   Run from site/:  python -I scripts/label-products.py [slug ...]
"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "public/images/products/raw"
OUT = ROOT / "public/images/products/labelled"
FONTS = pathlib.Path("C:/Windows/Fonts")
F_SEMI = FONTS / "seguisb.ttf"

BROWN = (29, 24, 20)
DARK_GOLD = (138, 100, 40)
CREAM = np.array([247, 240, 226.0])
GOLD = np.array([208, 164, 88.0])
# Luminance of the navy pack -> amber glass
GLASS = [(0.00, (18, 9, 4)), (0.10, (44, 21, 8)), (0.17, (78, 38, 14)), (0.24, (112, 58, 21)), (0.34, (156, 90, 36)), (0.55, (216, 158, 88)), (1.0, (255, 236, 205))]
# Same, for card and foil: matte dark brown
CARD = [(0.00, (18, 13, 9)), (0.12, (48, 34, 24)), (0.24, (74, 53, 37)), (0.45, (128, 100, 76)), (1.0, (250, 240, 225))]

# band: label top and bottom at the pack's centre column (source pixels), traced from the pack unless `sag` fixes its curve.
PACKS = {
    "vial": dict(band=(676, 1466), ramp=GLASS, size=112, inset=0.05),
    "bottle": dict(band=(520, 1395), ramp=GLASS, size=112, inset=0.05),
    "dropper": dict(band=(700, 1410), ramp=GLASS, size=112, inset=0.04),
    "nasal": dict(band=(800, 1400), sag=(4, 8), ramp=GLASS, size=92, inset=0.04),
    "pump": dict(band=(470, 1440), ramp=GLASS, size=80, inset=0.03),
    "tube": dict(band=(330, 1040), sag=(0, 0), ramp=CARD, size=104, inset=0.1),
    "jar": dict(band=(468, 822), sag=(10, 16), ramp=GLASS, size=120, inset=0.1),
    "blister": dict(ramp=CARD, size=88),
    "box-a": dict(ramp=CARD, size=96),
    "box-b": dict(ramp=CARD, size=96),
}

# slug: (pack, name lines, compounded)
PRODUCTS = {
    "compounded-semaglutide": ("vial", ["Semaglutide"], True),
    "compounded-tirzepatide": ("vial", ["Tirzepatide"], True),
    "compounded-sermorelin": ("vial", ["Sermorelin"], True),
    "compounded-nad": ("nasal", ["NAD+"], True),
    "compounded-glutathione": ("box-a", ["Glutathione"], True),
    "compounded-bpc-157": ("vial", ["BPC-157"], True),
    "compounded-mots-c": ("vial", ["MOTS-c"], True),
    "testosterone-therapy": ("vial", ["Testosterone"], False),
    "estradiol": ("blister", ["Estradiol"], False),
    "progesterone": ("jar", ["Progesterone"], True),
    "biest": ("pump", ["BIEST", "20:80"], True),
    "finasteride": ("dropper", ["Finasteride"], True),
    "minoxidil": ("bottle", ["Minoxidil"], False),
    "finasteride-minoxidil": ("box-b", ["Finasteride", "Minoxidil"], True),
    "tretinoin": ("tube", ["Tretinoin"], True),
    "tretinoin-hyaluronate": ("jar", ["Tretinoin", "Hyaluronate"], True),
    "azelaic-acid-niacinamide": ("pump", ["Azelaic Acid", "Niacinamide"], True),
    "sildenafil": ("blister", ["Sildenafil"], False),
    "tadalafil": ("bottle", ["Tadalafil"], False),
    "compounded-pt-141": ("vial", ["PT-141"], True),
}


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(lum, stops):
    return np.stack([np.interp(lum, [s for s, _ in stops], [c[k] for _, c in stops]) for k in range(3)], -1)


def edge(lum, x0, x1, guess, sign, reach=45):
    """Label edge per column: strongest lightness step near `guess`, fitted with a parabola so it stays a clean curve."""
    xs, ys = [], []
    for x in range(x0 + (x1 - x0) // 10, x1 - (x1 - x0) // 10, 6):
        col = lum[guess - reach : guess + reach, x - 3 : x + 4].mean(1)
        g = (np.convolve(col, [1, 1, 1, 1, 1], "valid")[6:] - np.convolve(col, [1, 1, 1, 1, 1], "valid")[:-6]) * sign
        if g.max() > 0.06:
            xs.append(x), ys.append(guess - reach + int(g.argmax()) + 5)
    if len(xs) < 12:
        return np.poly1d([guess])
    xs, ys = np.array(xs), np.array(ys)
    keep = abs(ys - np.median(ys)) < 16
    fit = np.poly1d(np.polyfit(xs[keep], ys[keep], 2))
    return fit


def recolour(pack):
    """Blank pack in the new colours, and the label's box (left, top, right, bottom)."""
    p = PACKS[pack]
    im = Image.open(RAW / f"{pack}.webp").convert("RGBA")
    a = np.asarray(im).astype(float)
    rgb, al = a[..., :3], a[..., 3]
    lum = rgb @ [0.299, 0.587, 0.114] / 255
    hsv = np.asarray(im.convert("RGB").convert("HSV")).astype(float)
    hue, sat = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    blue = smooth(hue, 192, 202) * smooth(sat, 0.22, 0.42)
    teal = smooth(hue, 145, 158) * (1 - smooth(hue, 192, 202)) * smooth(sat, 0.22, 0.42)
    # What is left is metal, white plastic, tablets and white card. Metal stays metal, only a little warmer; whites turn cream.
    white = smooth(lum, 0.60, 0.80)[..., None]
    grey = lum[..., None] * 255
    neutral = grey * np.array([1.02, 0.985, 0.93]) * (1 - white) + np.clip(lum[..., None] * CREAM * 1.04, 0, 255) * white
    out = neutral * (1 - blue - teal)[..., None] + ramp(lum, p["ramp"]) * blue[..., None]
    out += np.clip(GOLD * (0.42 + 1.35 * lum[..., None]), 0, 255) * teal[..., None]

    H, W = lum.shape
    if "band" in p:
        t, b = p["band"]
        mid = (t + b) // 2
        solid = np.where(al[mid] > 200)[0]
        if pack == "nasal":  # the loose cap stands beside the bottle
            solid = solid[: np.argmax(np.diff(solid) > 3) + 1] if (np.diff(solid) > 3).any() else solid
        x0, x1 = solid[0], solid[-1]
        if "sag" in p:
            u = np.poly1d([2 / (x1 - x0), -(x0 + x1) / (x1 - x0)])
            top, bot = (np.poly1d([y]) - k * u * u for y, k in zip((t, b), p["sag"]))
        else:
            top, bot = edge(lum, x0, x1, t, 1), edge(lum, x0, x1, b, -1)
        yy, xx = np.mgrid[0:H, 0:W]
        on = smooth(yy - top(xx), -1, 1) * (1 - smooth(yy - bot(xx), -1, 1)) * (xx <= (x1 + 6 if pack == "nasal" else W))
        # The pack's own light, so the paper follows the curve: average per column, normalised, softened.
        prof = lum[max(t, 560) + 60 : b - 60].mean(0) if pack != "jar" else lum[t + 40 : b - 40].mean(0)
        prof = np.convolve(np.pad(prof, 12, "edge"), np.ones(25) / 25, "valid")
        shade = np.clip(prof / np.percentile(prof[x0:x1], 80), 0, 1.06) ** 0.62
        rel = (xx - x0) / (x1 - x0)
        shade = shade[None, :] * (0.80 + 0.20 * smooth(np.minimum(rel, 1 - rel), 0, 0.13)) 
        if pack == "tube":  # straight sides that narrow: shade by distance from the tube's own edge, row by row
            first, last = np.argmax(al > 128, 1)[:, None], W - 1 - np.argmax(al[:, ::-1] > 128, 1)[:, None]
            rel = np.clip((xx - first) / np.maximum(last - first, 1), 0, 1)
            shade = 0.80 + 0.18 * smooth(np.minimum(rel, 1 - rel), 0, 0.2)
        fibre = np.random.default_rng(4).normal(0, 1.2, (H, W))[..., None]
        paper = np.clip(CREAM * shade[..., None] + fibre, 0, 255)
        # A hairline of gold at the top and bottom of the label
        d1, d2 = yy - top(xx), bot(xx) - yy
        line = np.maximum(smooth(d1, 13, 15) * (1 - smooth(d1, 18, 20)), smooth(d2, 13, 15) * (1 - smooth(d2, 18, 20)))[..., None]
        paper = paper * (1 - line * 0.75) + GOLD * 0.86 * shade[..., None] * line * 0.75
        out = out * (1 - on[..., None]) + paper * on[..., None]
        cx = (x0 + x1) / 2
        box = (x0, float(top(cx)), x1, float(bot(cx)))
    elif pack == "blister":
        yy, xx = np.mgrid[0:H, 0:W]
        edge_x = np.where(al[220] > 200)[0]
        box = (int(edge_x[0]) + 42, 104, int(edge_x[-1]) - 42, 340)
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).rounded_rectangle(box, 26, fill=255)
        on = np.asarray(m.filter(ImageFilter.GaussianBlur(0.8)))[..., None] / 255
        shade = np.clip(lum[..., None] / np.percentile(lum[120:320, 120:900], 70), 0.95, 1.02)
        out = out * (1 - on) + np.clip(CREAM * shade, 0, 255) * on
    else:
        box = (210, 325, 750, 1300)
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), al]).round().astype("uint8"), "RGBA"), box


def width(d, text, f, tracking=0.0):
    return sum(d.textlength(c, font=f) for c in text) + tracking * f.size * (len(text) - 1) if tracking else d.textlength(text, font=f)


def put(d, cx, y, text, f, fill, tracking=0.0):
    x = cx - width(d, text, f, tracking) / 2
    if not tracking:
        return d.text((x, y), text, font=f, fill=fill, anchor="ls")
    for c in text:
        d.text((x, y), c, font=f, fill=fill, anchor="ls")
        x += d.textlength(c, font=f) + tracking * f.size


def label(slug):
    pack, lines, comp = PRODUCTS[slug]
    p = PACKS[pack]
    base, (l, t, r, b) = recolour(pack)
    ink = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ink)
    cx, room = (l + r) / 2, (r - l) * (1 - 2 * p.get("inset", 0.09)) - 20
    if pack == "tube":  # the tube narrows towards the cap
        room *= 0.86
    size = p["size"]
    while max(width(d, s, ImageFont.truetype(str(F_SEMI), size)) for s in lines) > room:
        size -= 1
    if pack == "jar" and len(lines) > 1:
        size = 88
    name = ImageFont.truetype(str(F_SEMI), size)
    small = ImageFont.truetype(str(F_SEMI), max(24, round(size * 0.34)))
    while comp and width(d, "COMPOUNDED", small, 0.18) > room:
        small = ImageFont.truetype(str(F_SEMI), small.size - 1)
    lead = size * 1.12
    block = lead * (len(lines) - 1) + size * 0.72 + (small.size * 0.72 + size * 0.52 if comp else 0)
    y = (t + b) / 2 - block / 2
    if comp:
        put(d, cx, y + small.size * 0.72, "COMPOUNDED", small, (*DARK_GOLD, 255), 0.18)
        y += small.size * 0.72 + size * 0.52
    for i, s in enumerate(lines):
        put(d, cx, y + size * 0.72 + i * lead, s, name, (*BROWN, 250))
    out = Image.alpha_composite(base, ink)

    # Square, transparent canvas with the pack centred at a consistent size.
    out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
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
