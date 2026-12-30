"""
Recolours the navy and teal brand assets to the dark brown and gold palette (revision request, December 2026).
Shapes and lettering are untouched; only colours change. Running it twice is harmless: no blue is left the second time.

Run from site/:  python -I scripts/recolor-gold.py
"""
import glob, pathlib
import numpy as np
from PIL import Image, ImageFilter

BRAND = pathlib.Path("public/brand")
BROWN, CREAM = (0x35, 0x25, 0x1A), (0xF6, 0xF2, 0xEB)
# Shield: luminance to gold, sampled from the client's gold logo sheet.
STOPS = [(0.00, (138, 96, 30)), (0.22, (154, 110, 38)), (0.42, (186, 142, 62)), (0.68, (228, 196, 124)), (0.90, (246, 228, 182)), (1.0, (250, 238, 206))]


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(lum):
    return np.stack([np.interp(lum, [s for s, _ in STOPS], [c[k] for _, c in STOPS]) for k in range(3)], -1)


def gold_shield(im, clear_white):
    """Gold shield. clear_white cuts the white gaps out (dark backgrounds), worked at 4x so the cut edges stay smooth."""
    size = im.size
    im = im.convert("RGBA").resize((im.width * 4, im.height * 4), Image.LANCZOS)
    a = np.asarray(im).astype(float)
    rgb, al = a[..., :3], a[..., 3]
    lum = (rgb @ [0.299, 0.587, 0.114]) / 255
    if clear_white:
        hi, lo = rgb.max(-1), rgb.min(-1)
        gap = (lo > 232) & (hi - lo < 18)
        gap = Image.fromarray((gap * 255).astype("uint8")).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MaxFilter(7))
        near = np.asarray(gap.filter(ImageFilter.MaxFilter(9))) > 0
        inner = np.asarray(Image.fromarray((lum * 255).astype("uint8")).filter(ImageFilter.MinFilter(13))) / 255
        out = ramp(np.where(near, inner, lum))
        al = al * (1 - np.asarray(gap.filter(ImageFilter.GaussianBlur(2))) / 255.0)
    else:
        white = smooth(rgb.min(-1), 222, 248)[..., None]
        out = ramp(lum) * (1 - white) + 255 * white
    return Image.fromarray(np.dstack([out, al]).round().clip(0, 255).astype("uint8"), "RGBA").resize(size, Image.LANCZOS)


def flat(im, colour):
    a = np.asarray(im.convert("RGBA")).copy()
    a[..., :3] = colour
    return Image.fromarray(a, "RGBA")


def logos():
    shield = Image.open(BRAND / "shield.webp").convert("RGBA")
    r, g, b, _ = np.asarray(shield).astype(int).transpose(2, 0, 1)
    if (b - r > 40).mean() < 0.05:
        print("logos already gold")
        return
    light, dark = gold_shield(shield, False), gold_shield(shield, True)
    word = Image.open(BRAND / "wordmark.webp")
    horiz = Image.open(BRAND / "logo-horizontal.webp").convert("RGBA")
    cols = np.asarray(horiz)[..., 3].max(0) > 20
    gap = next(x for x in range(60, horiz.width) if not cols[x : x + 12].any())  # space between shield and name
    for name, clear, colour in [("logo-horizontal", False, BROWN), ("logo-horizontal-white", True, CREAM)]:
        out = Image.new("RGBA", horiz.size, (0, 0, 0, 0))
        out.paste(gold_shield(horiz.crop((0, 0, gap, horiz.height)), clear), (0, 0))
        out.paste(flat(horiz.crop((gap, 0, *horiz.size)), colour), (gap, 0))
        out.save(BRAND / f"{name}.webp", lossless=True)
    light.save(BRAND / "shield.webp", lossless=True)
    dark.save(BRAND / "shield-dark.webp", lossless=True)
    flat(word, BROWN).save(BRAND / "wordmark.webp", lossless=True)
    flat(word, CREAM).save(BRAND / "wordmark-white.webp", lossless=True)
    for name in ("favicon.png", "apple-touch-icon.png"):
        gold_shield(Image.open(BRAND / name), False).save(BRAND / name)


def pack(path, low=0.30, low_teal=0.34, gold=(0.55, 1.45)):
    im = Image.open(path)
    alpha = im.getchannel("A") if im.mode == "RGBA" else None
    hsv = np.asarray(im.convert("RGB").convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    blue = smooth(h, 192, 202) * (1 - smooth(h, 236, 250)) * smooth(s, low, low + 0.18)
    teal = smooth(h, 150, 160) * (1 - smooth(h, 192, 202)) * smooth(s, low_teal, low_teal + 0.16)

    def shade(hue, sat, val):
        x = np.dstack([np.full_like(h, hue * 255 / 360), np.clip(sat, 0, 1) * 255, np.clip(val, 0, 1) * 255])
        return np.asarray(Image.fromarray(x.astype("uint8"), "HSV").convert("RGB")).astype(float)

    base = np.asarray(im.convert("RGB")).astype(float)
    out = base * (1 - blue - teal)[..., None]
    out += shade(28, s * 0.42, v * 0.74) * blue[..., None]
    out += shade(41, s * gold[0], v * gold[1]) * teal[..., None]
    res = Image.fromarray(np.clip(out, 0, 255).round().astype("uint8"), "RGB")
    if alpha:
        res.putalpha(alpha)
    res.save(path, quality=92, method=4)


if __name__ == "__main__":
    logos()
    for f in sorted(glob.glob("public/images/products/labelled/*.webp")):
        carton = "glutathione" in f or "finasteride-minoxidil" in f  # white label: needs a darker gold to stay readable
        pack(f, low=0.10, low_teal=0.08, gold=(0.9, 0.95) if carton else (0.55, 1.45))
    for f in sorted(glob.glob("public/images/gen/shot-*-label.webp")):
        pack(f, low=0.16)
    # The two cut-outs on the homepage that show packs or the app.
    pack("public/images/cutouts/box-stool.webp")
    pack("public/images/cutouts/phone.webp", low=0.0, low_teal=0.0)
    print("packs recoloured")
