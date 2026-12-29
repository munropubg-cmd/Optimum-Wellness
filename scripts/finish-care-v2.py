"""Crops and saves the Dec 30 treatment card photos (masters in ../image-masters). Run from site/: python -I scripts/finish-care-v2.py"""
from PIL import Image

M, OUT = "../image-masters/care-v2-", "public/images/gen/care-"
# name: crop box, or None for the whole frame
CARDS = {
    "weight": (180, 20, 880, 895),  # tighter on the waist
    "peptides": None,
    "testosterone": None,
    "hair": None,
    "sexual": (640, 0, 1331, 864),  # portrait crop of the wide photo
}
for name, box in CARDS.items():
    im = Image.open(f"{M}{name}.jpg").convert("RGB")
    if box:
        im = im.crop(box)
    if im.width < 1024:
        im = im.resize((1024, round(im.height * 1024 / im.width)), Image.LANCZOS)
    im.save(f"{OUT}{name}-v2.webp", quality=90, method=6)
Image.open(f"{M}sexual.jpg").convert("RGB").save(f"{OUT}sexual-wide-v2.webp", quality=90, method=6)
