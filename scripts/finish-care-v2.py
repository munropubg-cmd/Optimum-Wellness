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
save("v7-peptides", "care-peptides-v7", 1024, (25, 118, 868, 1045))  # shoulders up, less of the panel
save("v5-testosterone", "care-testosterone-v5", 1024, (0, 0, 1024, 1262))
save("v2-hair", "care-hair-v2", 1024)
save("v2-sexual", "care-sexual-v2", 1024, (640, 0, 1331, 864))  # portrait crop of the wide photo
save("v2-sexual", "care-sexual-wide-v2", 1536)
# Section backgrounds. The header bar and the slow parallax cover the top of each photo, so the plain blurred backdrop is
# carried on upward to give the heads room: "up" stretches the top edge (sky, walls), "mirror" reflects it (trees).
# `gap` is an object cut by the top edge, which must not be carried on with it. `patch` paints out a small logo.
def headroom(name, extra, how="up", gap=None, patch=None, v="v4", photo=None):
    a = np.asarray(photo or Image.open(f"{M}{v}-sec-{name}.jpg").convert("RGB")).copy()
    if patch:
        x0, y0, x1, y1 = patch
        m = np.zeros(a.shape[:2], np.uint8)
        m[y0:y1, x0:x1] = 255
        a = cv2.inpaint(a, m, 5, cv2.INPAINT_TELEA)
    a = a.astype(np.float32)
    if how == "mirror":
        strip = a[:55]  # above every head
        tiles = [strip[::-1] if i % 2 == 0 else strip for i in range(extra // 55 + 1)][::-1]
        top = cv2.GaussianBlur(np.vstack([*tiles, strip]), (0, 0), 14)[-55 - extra : -55]
        blend = np.linspace(1, 0, 40)[:, None, None]
        soft = cv2.GaussianBlur(a[:60], (0, 0), 14)
        a[:40] = soft[:40] * blend + a[:40] * (1 - blend)
    else:
        row = a[:4].mean(0, keepdims=True)
        if gap:
            x0, x1 = gap
            t = np.linspace(0, 1, x1 - x0)[None, :, None]
            row[:, x0:x1] = row[:, x0 - 12 : x0].mean(1, keepdims=True) * (1 - t) + row[:, x1 : x1 + 12].mean(1, keepdims=True) * t
        top = np.repeat(cv2.GaussianBlur(np.repeat(row, 9, 0), (0, 0), 4)[4:5], extra, 0)
    top = top + np.random.default_rng(1).normal(0, 1.8, (extra, a.shape[1], 1))
    out = Image.fromarray(np.vstack([top, a]).clip(0, 255).astype("uint8"))
    out.resize((1920, round(out.height * 1920 / out.width)), Image.LANCZOS).save(f"{OUT}sec-{name}-{v}.webp", quality=90, method=6)


def grey_shower():
    """The earlier shower photo, with its green tiles turned to neutral dark grey. Skin and water are left alone."""
    im = Image.open(f"{OUT}sec-hair-8k.webp").convert("RGB").resize((1920, 1080), Image.LANCZOS)
    hsv = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2HSV).astype(np.float32)
    h, sat, val = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
    cool = np.clip((h - 75) / 25, 0, 1) * np.clip((290 - h) / 25, 0, 1)
    cool = cv2.GaussianBlur(cool, (0, 0), 2)
    hsv[..., 1] = sat * (1 - 0.88 * cool)
    hsv[..., 2] = val * (1 - 0.20 * cool * np.clip((215 - val) / 60, 0, 1))
    return Image.fromarray(cv2.cvtColor(hsv.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB))


headroom("weight", 110, v="v5")
headroom("hair", 75, v="v5", photo=grey_shower())
headroom("testosterone", 130, how="mirror", patch=(1015, 768, 1050, 796))
headroom("peptides", 150, gap=(540, 1090))
headroom("sexual", 110, how="mirror", patch=(1265, 0, 1325, 34), v="v5")
