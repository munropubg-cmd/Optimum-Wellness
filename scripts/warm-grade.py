"""
Warm grade for photos and film (final revision round, December 30, 2026): nothing on the site stays navy, pale blue or teal.
Blues, teals and purples become warm neutrals at the same lightness and greens turn olive; skin keeps its own colour.

Always starts from the original file (git tag navy-teal-v1), so running it again gives the same result.
Run from site/:  python -I scripts/warm-grade.py [file name part ...]
"""
import io, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

SOURCE = "navy-teal-v1"
D65 = np.array([0.95047, 1.0, 1.08883])
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]], dtype=np.float32)


def to_lab(rgb):
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    x = c @ M.T / D65
    f = np.where(x > 0.008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])


def to_rgb(L, a, b):
    y = (L + 16) / 116
    f = np.stack([y + a / 500, y, y - b / 200], -1)
    x = np.where(f > 0.206893, f**3, (f - 16 / 116) / 7.787) * D65
    c = np.clip(x @ np.linalg.inv(M).T, 0, 1)
    return np.clip(np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055), 0, 1)


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def floor(x, m, s):
    return m + s * np.logaddexp(0, (x - m) / s)


def grade(rgb, warmth=5.0, olive=-3.0, amber=0.0, tint=0.0, hue=74, reds=38):
    """warmth: least yellow any tone keeps. olive: greenest a tone may be. amber: red light turned to gold (hue sets how far, reds the least chroma it touches). tint: pull strong blues to tan."""
    L, a, b = to_lab(rgb)
    cool = smooth(-b, 0, 22)
    a2 = floor(a * (1 - 0.85 * cool), olive, 3.0)
    keep = 1 - 0.45 * smooth(L, 82, 99)  # whites stay close to white
    b2 = floor(b, warmth * keep, 4.0)
    strong = smooth(np.hypot(a, b), 10, 40) * smooth(np.maximum(-b, -a - 4), 2, 18)
    a2, b2 = a2 + tint * 0.25 * strong, b2 + tint * strong
    if amber:
        C = np.hypot(a2, b2)
        red = smooth(C, reds, reds + 24) * smooth(a2 - b2 * 0.75, 0, 14) * amber
        h = np.radians(hue)
        a2 = a2 * (1 - red) + red * np.cos(h) * C * 0.72
        b2 = b2 * (1 - red) + red * np.sin(h) * C * 0.72
        L = L + red * (8 + L * 0.12)
    return to_rgb(L, a2, b2)


def cube(path, mix=1.0, **kw):
    """The same grade as a lookup table, for ffmpeg. mix: how much of the grade to apply."""
    n = 33
    g = np.linspace(0, 1, n)
    b, gr, r = np.meshgrid(g, g, g, indexing="ij")
    src = np.stack([r, gr, b], -1)
    out = (src * (1 - mix) + grade(src, **kw) * mix).reshape(-1, 3)
    pathlib.Path(path).write_text(f"LUT_3D_SIZE {n}\n" + "\n".join("%.5f %.5f %.5f" % tuple(v) for v in out))


# file (under public/images): settings
STUDIO = dict(warmth=10, tint=11, olive=1.5)
OUTDOOR = dict(warmth=8, tint=5, olive=0)
RED = dict(warmth=7, amber=1.0, reds=20, olive=1)
FILES = {
    **{f"gen/{n}.webp": STUDIO for n in ("card-labeled-8k", "card-compounded-8k", "card-commercial-8k", "med-glp1", "med-dual", "med-ghrh", "med-coenzyme", "med-hormones", "med-5ari", "med-retinoid", "med-pde5")},
    **{f"stock/{n}.webp": STUDIO for n in ("labs-order", "labs-plan", "labs-review", "labs-sample", "life-checkin", "life-refill", "life-support")},
    **{f"gen/{n}.webp": OUTDOOR for n in ("care-testosterone-v9", "sec-testosterone-v9", "sec-weight-v5", "sec-hair-v5", "care-hair-v2", "care-weight-v3", "sec-hormone-v7", "care-skin-8k", "sec-hrt", "area-hrt-arms", "hiw-delivery", "hiw-intake", "hiw-review", "sec-sexual-v5", "care-sexual-v2", "care-sexual-wide-v2")},
    **{f"cutouts/{n}.webp": STUDIO for n in ("doctor", "phone", "box-stool")},
    "stock/life-arrives.webp": dict(warmth=10, tint=11, olive=1.5, amber=1.0, hue=62, reds=6),  # red door to brown
    "gen/care-peptides-v7.webp": RED,
    "gen/sec-peptides-v4.webp": RED,
    "stills/hair-coast.webp": OUTDOOR,
    "banners/5.jpg": OUTDOOR,
    "how-it-works-bg.jpg": OUTDOOR,
}


def run(item):
    name, kw = item
    path = f"public/images/{name}"
    raw = subprocess.run(["git", "show", f"{SOURCE}:{path}"], capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw))
    alpha = im.getchannel("A") if im.mode == "RGBA" else None
    rgb = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    out = np.concatenate([grade(part, **kw) for part in np.array_split(rgb, max(1, rgb.shape[0] // 400))])
    noise = np.random.default_rng(1).uniform(-0.5, 0.5, out.shape)  # avoids banding in smooth skies
    res = Image.fromarray(np.clip(out * 255 + noise, 0, 255).round().astype("uint8"), "RGB")
    if alpha:
        res.putalpha(alpha)
    res.save(path, quality=90, **({"method": 4} if path.endswith("webp") else {"optimize": True}))
    return name


if __name__ == "__main__":
    todo = [i for i in FILES.items() if not sys.argv[1:] or any(a in i[0] for a in sys.argv[1:])]
    with ThreadPoolExecutor(4) as ex:
        print(len(list(ex.map(run, todo))), "graded")
