"""
Cuts our own studio portrait out of its plain backdrop for the Hormone Therapy stage and warms the blue clothes to suit the brown and gold palette. No AI credits used.

Run from site/:  python -I scripts/cut-people.py
"""
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

G, OUT = "public/images/gen/", "public/images/people/"
# name: (source, hue of the clothes, saturation, brightness)
JOBS = {
    "person-hormones": ("med-hormones", 34, 0.62, 1.12),
}
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

session = new_session("isnet-general-use")
for name, (src, hue, sat, val) in JOBS.items():
    im = Image.open(f"{G}{src}.webp").convert("RGB")
    cut = np.asarray(remove(im, session=session, alpha_matting=False)).astype(float)
    rgb, al = np.asarray(im).astype(np.float32), cut[..., 3] / 255
    # Edge pixels still carry some backdrop: estimate it locally and take it out.
    bg = np.dstack([cv2.blur(rgb[..., k] * (al < 0.04), (61, 61)) for k in range(3)]) / (cv2.blur((al < 0.04).astype(np.float32), (61, 61))[..., None] + 1e-4)
    a3 = np.clip(al, 0.15, 1)[..., None]
    rgb = np.where((al > 0.03)[..., None] & (al < 0.97)[..., None], np.clip((rgb - bg * (1 - a3)) / a3, 0, 255), rgb)
    al = np.clip((al - 0.12) / 0.86, 0, 1)
    hsv = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s, v = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    m = smooth(h, 150, 176) * (1 - smooth(h, 250, 270)) * smooth(s, 0.05, 0.13)
    warm = np.dstack([np.full_like(h, hue / 2), np.clip(s * sat, 0, 0.42) * 255, np.clip(v * val, 0, 0.93) * 255]).astype(np.uint8)
    rgb = rgb * (1 - m[..., None]) + cv2.cvtColor(warm, cv2.COLOR_HSV2RGB) * m[..., None]
    img = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), "RGBA")
    img.crop(img.getchannel("A").point(lambda x: 255 if x > 20 else 0).getbbox()).save(f"{OUT}{name}.webp", quality=92)
