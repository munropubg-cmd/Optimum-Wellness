"""Crops and saves the Dec 30 treatment photos (masters in ../image-masters). Run from site/: python -I scripts/finish-care-v2.py"""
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
# Section backgrounds
for name in ("weight", "peptides", "testosterone", "hair"):
    save(f"v3-sec-{name}", f"sec-{name}-v3", 1920)
# Sexual Health section: same photo, warmed so it sits with the golden-hour set
a = np.asarray(Image.open(f"{OUT}sec-sexual-8k.webp").convert("RGB").resize((1920, 1080), Image.LANCZOS)).astype(float) / 255
a = (a ** np.array([0.90, 0.98, 1.12])) * np.array([1.05, 0.98, 0.86])
Image.fromarray((a.clip(0, 1) * 255).round().astype("uint8")).save(f"{OUT}sec-sexual-v3.webp", quality=90, method=6)
