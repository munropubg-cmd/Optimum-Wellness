"""
Skincare photos: the photographed pack recoloured in place (amber glass or brown tube, gold band) with a cream label that
follows the photo's own light, and the room behind it graded warm. Name and "Compounded" only, as on the packshots.
Run from site/:  python -I scripts/label-shots.py
"""
import runpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

P = runpy.run_path("scripts/label-products.py", run_name="lib")
W = runpy.run_path("scripts/warm-grade.py", run_name="lib")
smooth = P["smooth"]

# sides: the pack's outline as (y, left, right) at two heights, and its foot, on a 500 px wide copy. band: label top and bottom at the centre, sag: how far its ends sit above the centre.
SHOTS = {
    "tube": dict(sides=((150, 181, 319), (435, 204, 296)), foot=440, radius=1, band=(490, 780), sag=(3, 6), ramp=P["CARD"], names=["Tretinoin"], size=42, gain=1.25),
    "jar": dict(sides=((374, 152.5, 347), (512, 152.5, 347)), foot=511, radius=17, band=(806, 985), sag=(7, 10), ramp=P["GLASS"], names=["Tretinoin", "Hyaluronate"], size=46, gain=1.7),
    "pump": dict(sides=((240, 208.5, 290), (512, 208.5, 290)), foot=510, radius=8, band=(560, 960), sag=(4, 6), ramp=P["GLASS"], names=["Azelaic Acid", "Niacinamide"], size=22, gain=1.35),
}


def shot(name, sides, foot, radius, band, sag, ramp, names, size, gain):
    im = Image.open(f"public/images/gen/shot-{name}.webp").convert("RGB")
    rgb = np.asarray(im).astype(np.float32)
    H, w = rgb.shape[:2]
    lum = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32) / 255
    hsv = np.asarray(im.convert("HSV")).astype(float)
    hue, sat = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    yy, xx = np.mgrid[0:H, 0:w]
    K = 1024 / 500
    (y0, l0, r0), (y1, l1, r1) = [[v * K for v in q] for q in sides]
    lf, rf = np.poly1d(np.polyfit([y0, y1], [l0, l1], 1)), np.poly1d(np.polyfit([y0, y1], [r0, r1], 1))
    left, right = lf(yy), rf(yy)
    # Rounded foot: the outline draws in over the last few pixels
    R = radius * K
    dy = np.clip(yy - (foot * K - R), 0, R)
    cut = R - np.sqrt(R * R - dy * dy) + 5 * (dy > 0)
    outline = smooth(xx - left - cut, -4, 1) * smooth(right - xx - cut, -4, 1) * (yy > y0 - 14) * (yy < foot * K)
    near = (xx > left - 6) & (xx < right + 6) & (yy > y0 - 100) & (yy < foot * K)  # the thin teal band sits above or below the body
    teal = smooth(hue, 150, 162) * (1 - smooth(hue, 188, 196)) * smooth(sat, 0.22, 0.36) * smooth(lum, 0.16, 0.24) * near * (1 - outline * (yy > y0 + 6 * K) * (yy < y1 - 6 * K))
    teal = np.asarray(Image.fromarray((teal * 255).astype("uint8")).filter(ImageFilter.MedianFilter(7))) / 255
    navy = outline * (1 - smooth(lum, 0.40, 0.52)) * (1 - teal)

    room = W["grade"](rgb / 255, warmth=8, tint=9, olive=1) * 255
    out = room * (1 - navy - teal)[..., None] + P["ramp"](np.clip(lum * gain, 0, 1), ramp) * navy[..., None]
    out += np.clip(P["GOLD"] * (0.5 + 1.2 * lum[..., None]), 0, 255) * teal[..., None]

    cx = (left + right) / 2
    u = (xx - cx) / ((right - left) / 2)
    top, bot = band[0] - sag[0] * u**2, band[1] - sag[1] * u**2
    on = smooth(yy - top, -0.8, 0.8) * (1 - smooth(yy - bot, -0.8, 0.8)) * smooth(1 - np.abs(u), -0.004, 0.012)
    soft = np.asarray(Image.fromarray((np.clip(lum * 3, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9))) / 255
    ref = np.percentile(soft[(on > 0.9)], 90)
    shade = (0.84 + 0.16 * np.clip(soft / ref, 0, 1.02)) * (0.86 + 0.14 * smooth(1 - np.abs(u), 0, 0.3))
    paper = np.array([253, 244, 226.0]) * shade[..., None]
    d = np.minimum(yy - top, bot - yy)
    line = (smooth(d, 6, 7.2) * (1 - smooth(d, 8.4, 9.6)))[..., None] * 0.75
    paper = paper * (1 - line) + P["GOLD"] * 0.85 * shade[..., None] * line

    # Lettering takes the same light as the paper
    ink = Image.new("L", (w, H), 0); gold = Image.new("L", (w, H), 0)
    di, dg = ImageDraw.Draw(ink), ImageDraw.Draw(gold)
    f = ImageFont.truetype(str(P["F_SEMI"]), size)
    s = ImageFont.truetype(str(P["F_SEMI"]), max(11, round(size * 0.36)))
    mid = float((lf(sum(band) / 2) + rf(sum(band) / 2)) / 2)
    lead = size * 1.12
    block = s.size * 0.72 + size * 0.5 + size * 0.72 + lead * (len(names) - 1)
    y = sum(band) / 2 - block / 2 + s.size * 0.72
    P["put"](dg, mid, y, "COMPOUNDED", s, 255, 0.18)
    y += size * 0.5 + size * 0.72
    for i, n in enumerate(names):
        P["put"](di, mid, y + i * lead, n, f, 250)
    for m, c in ((gold, P["DARK_GOLD"]), (ink, P["BROWN"])):
        k = np.asarray(m)[..., None] / 255
        paper = paper * (1 - k) + np.array(c, dtype=float) * k
    out = out * (1 - on[..., None]) + paper * on[..., None]
    Image.fromarray(np.clip(out, 0, 255).round().astype("uint8")).save(f"public/images/gen/shot-{name}-label.webp", quality=90, method=5)


for n, kw in SHOTS.items():
    shot(n, **kw)
