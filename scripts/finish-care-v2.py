"""Crops and saves the Dec 30 treatment photos (masters in ../image-masters). Run from site/: python -I scripts/finish-care-v2.py"""
import cv2
import numpy as np
from PIL import Image

M, OUT = "../image-masters/care-", "public/images/gen/"


def save(src, dest, width, box=None):
    im = Image.open(f"{M}{src}.jpg").convert("RGB")
    if box:
        im = im.crop(box)
    if im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f"{OUT}{dest}.webp", quality=90, method=6)


# Treatment cards
save("v3-weight-b", "care-weight-v3", 1024, (190, 0, 1024, 1042))
save("v3-peptides", "care-peptides-v3", 1024)
save("v2-testosterone", "care-testosterone-v2", 1024)
save("v3-hair", "care-hair-v3", 1024)
save("v2-sexual", "care-sexual-v2", 1024, (640, 0, 1331, 864))  # portrait crop of the wide photo
save("v2-sexual", "care-sexual-wide-v2", 1536)
# Section backgrounds. The header bar and the slow parallax cover the top of each photo, so the plain blurred backdrop is
# carried on upward to give the heads room. `gap` is an object cut by the top edge, which must not be carried on with it;
# `lean` shifts the backdrop sideways as it rises, to follow a sloping hillside.
def headroom(name, extra, gap=None, lean=0.0):
    a = np.asarray(Image.open(f"{M}v3-sec-{name}.jpg").convert("RGB")).astype(np.float32)
    row = a[:4].mean(0, keepdims=True)
    if gap:
        x0, x1 = gap
        t = np.linspace(0, 1, x1 - x0)[None, :, None]
        row[:, x0:x1] = row[:, x0 - 12 : x0].mean(1, keepdims=True) * (1 - t) + (row[:, x1 : x1 + 12] if x1 < a.shape[1] else row[:, x0 - 60 : x0]).mean(1, keepdims=True) * t
    top = np.repeat(row, extra, 0)
    soft = cv2.GaussianBlur(np.repeat(row, 9, 0), (0, 0), 28)[4:5]
    if lean:
        for y in range(extra):
            d = int((extra - y) * lean)
            top[y, d:] = row[0, : a.shape[1] - d]
            top[y, :d] = row[0, :1]
        top = cv2.GaussianBlur(np.vstack([top, a[:40]]), (0, 0), 5)[:extra]
        soft = top
    k = np.linspace(1, 0, extra)[:, None, None] ** 0.6
    top = top * (1 - k) + soft * k + np.random.default_rng(1).normal(0, 1.6, (extra, a.shape[1], 1))
    out = Image.fromarray(np.vstack([top, a]).clip(0, 255).astype("uint8"))
    out.resize((1920, round(out.height * 1920 / out.width)), Image.LANCZOS).save(f"{OUT}sec-{name}-v3.webp", quality=90, method=6)


headroom("weight", 130)
headroom("hair", 170, lean=1.7)
headroom("testosterone", 210, gap=(1180, 1536))
headroom("peptides", 190, gap=(755, 1312))
# Sexual Health section: same photo, warmed so it sits with the golden-hour set
a = np.asarray(Image.open(f"{OUT}sec-sexual-8k.webp").convert("RGB").resize((1920, 1080), Image.LANCZOS)).astype(float) / 255
a = (a ** np.array([0.90, 0.98, 1.12])) * np.array([1.05, 0.98, 0.86])
Image.fromarray((a.clip(0, 1) * 255).round().astype("uint8")).save(f"{OUT}sec-sexual-v3.webp", quality=90, method=6)
