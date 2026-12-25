"""Natural colour for the Areas of Care set (no credits): pulls the orange cast back to true skin and clean whites,
keeps shadows neutral, adds a little contrast and fine grain. Run from site/: python -I scripts/grade-care.py"""
import pathlib, sys
import cv2, numpy as np
M = pathlib.Path(__file__).resolve().parents[2] / "image-masters"
# (yellow kept, red kept, exposure, contrast) per image; 1.0 = unchanged
G = {"peptides": (.86, .92, 1.10, 1.03), "hair": (.70, .84, 1.08, 1.04), "sexual": (.64, .84, 1.24, 1.02)}
def grade(k):
    y, r, ex, ct = G[k]
    im = cv2.imread(str(M / f"care-{k}-2.jpg")).astype(np.float32) / 255
    L, a, b = cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2LAB))
    red = np.clip((a - 42) / 18, 0, 1)            # leave true reds (the LED panel) alone
    sh = np.clip(L / 45, .55, 1)                  # shadows go more neutral than midtones
    b = b * (y * sh * (1 - red) + red); a = a * (r * (0.5 + 0.5 * sh) * (1 - red) + red)
    x = np.clip(L / 100 * 1.0, 0, 1) ** (1 / ex)
    x = np.clip((x - .45) * ct + .45, 0, 1)
    out = cv2.cvtColor(cv2.merge([x * 100, a, b]), cv2.COLOR_LAB2BGR)
    g = np.random.default_rng(7).normal(0, .011, out.shape[:2]).astype(np.float32)[..., None]
    return (np.clip(out + g, 0, 1) * 255).astype(np.uint8)
if __name__ == "__main__":
    for k in sys.argv[1:] or G:
        cv2.imwrite(str(M / f"care-{k}-graded.png"), grade(k))
