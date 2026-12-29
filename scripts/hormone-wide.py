"""16:9 version of the approved Hormone Therapy photo: the sharp card photo laid over its own wide frame. No AI credits.
Run from site/: python -I scripts/hormone-wide.py <first video frame.png> <output.png>"""
import sys
import cv2
import numpy as np
from PIL import Image

wide = cv2.imread(sys.argv[1])
card = cv2.cvtColor(np.asarray(Image.open("public/images/gen/care-hormone-8k.webp").convert("RGB")), cv2.COLOR_RGB2BGR)
S = 2
base = cv2.resize(wide, None, fx=S, fy=S, interpolation=cv2.INTER_LANCZOS4)  # 3840 x 2160
sift = cv2.SIFT_create(8000)
k1, d1 = sift.detectAndCompute(cv2.cvtColor(card, cv2.COLOR_BGR2GRAY), None)
k2, d2 = sift.detectAndCompute(cv2.cvtColor(base, cv2.COLOR_BGR2GRAY), None)
good = [m for m, n in cv2.BFMatcher().knnMatch(d1, d2, k=2) if m.distance < 0.72 * n.distance]
A, inl = cv2.estimateAffinePartial2D(np.float32([k1[m.queryIdx].pt for m in good]), np.float32([k2[m.trainIdx].pt for m in good]), ransacReprojThreshold=8)
print("matches", len(good), "inliers", int(inl.sum()), "scale", round(float(np.hypot(A[0, 0], A[1, 0])), 3))
h, w = base.shape[:2]
top = cv2.warpAffine(card, A, (w, h), flags=cv2.INTER_AREA)
mask = cv2.warpAffine(np.full(card.shape[:2], 255, np.uint8), A, (w, h))
mask = cv2.erode(mask, np.ones((15, 15), np.uint8), borderType=cv2.BORDER_CONSTANT, borderValue=255)
dist = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
a = np.clip(dist / 170, 0, 1)[..., None]
a = a * a * (3 - 2 * a)
# Match the card's colour to the frame at low frequency so the join is invisible.
m3 = (mask > 0)[..., None].astype(np.float32)
blur = lambda x: cv2.GaussianBlur(cv2.resize(x, (w // 8, h // 8), interpolation=cv2.INTER_AREA), (0, 0), 24)
n = blur(np.repeat(m3, 3, 2)) + 1e-3
shift = cv2.resize(blur(base * m3) / n - blur(top * m3) / n, (w, h))
fixed = top + shift * (1 - a * 0.6)
cv2.imwrite(sys.argv[2], (base * (1 - a) + fixed * a).clip(0, 255).astype(np.uint8))
