"""Free finishing for two Areas of Care photos: seagulls composited into Hormone Therapy, cool grade for Peptides."""
import pathlib
import cv2, numpy as np
from PIL import Image
from rembg import remove, new_session
M = pathlib.Path(__file__).resolve().parents[2] / "image-masters"
S = new_session("u2net")

def gull(n, box, lift, cut):
    """cut 'net' = u2net mask, 'grab' = u2net seed refined with GrabCut (thin wings on a bright sky)."""
    im = Image.open(M / f"care-hormone-try{n}.jpg").convert("RGB").crop(box)
    a = np.asarray(remove(im.resize((im.width * 2, im.height * 2), Image.LANCZOS), session=S, only_mask=True).resize(im.size, Image.LANCZOS))
    if cut == "grab":
        m = np.full(a.shape, cv2.GC_PR_BGD, np.uint8); m[a > 40] = cv2.GC_PR_FGD; m[a > 200] = cv2.GC_FGD
        m[:4] = m[-4:] = 0; m[:, :2] = m[:, -2:] = 0
        cv2.grabCut(np.asarray(im)[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
        a = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats((a > 60).astype(np.uint8))
    a = a * cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5)))
    al = np.clip((cv2.GaussianBlur(a.astype(np.float32) / 255, (0, 0), 1.0) - .28) / .62, 0, 1)
    rgb = np.asarray(im).astype(np.float32) / 255
    g = rgb.mean(2, keepdims=True)
    rgb = np.clip((g + (rgb - g) * .6) ** (1 / lift) * np.array([1.03, 1., .95], np.float32), 0, 1)   # white feathers in warm light
    out = Image.fromarray((np.dstack([rgb, al]) * 255).astype(np.uint8), "RGBA")
    return out.crop(out.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())

def place(bg, g, w, x, y, rot=0, flip=False, blur=0.0):
    g = g.resize((w, round(g.height * w / g.width)), Image.LANCZOS)
    if flip: g = g.transpose(Image.FLIP_LEFT_RIGHT)
    if rot: g = g.rotate(rot, Image.BICUBIC, expand=True)
    if blur:
        v = np.asarray(g).astype(np.float32); al = v[..., 3:] / 255
        pm = cv2.GaussianBlur(np.dstack([v[..., :3] * al, al]), (0, 0), blur)
        g = Image.fromarray(np.dstack([np.clip(pm[..., :3] / np.maximum(pm[..., 3:], 1e-3), 0, 255), pm[..., 3] * 255]).astype(np.uint8), "RGBA")
    bg.alpha_composite(g, (x, y))

bg = cv2.imread(str(M / "care-hormone-final.png")); m = np.zeros(bg.shape[:2], np.uint8)
for x, y, r in [(618, 38, 46), (730, 92, 36)]: cv2.circle(m, (x, y), r, 255, -1)       # the two dark birds
sky = cv2.inpaint(bg, m, 9, cv2.INPAINT_TELEA); sm = cv2.GaussianBlur(sky, (0, 0), 14)
w = cv2.GaussianBlur(m, (0, 0), 6).astype(np.float32)[..., None] / 255
sky = sky * (1 - w) + (sm + np.random.default_rng(1).normal(0, 2.2, bg.shape[:2] + (1,))) * w
bg = Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8)[..., ::-1]).convert("RGBA")
near = gull(4, (690, 90, 980, 300), 1.75, "net")
far, far2 = gull(1, (690, 0, 1024, 220), 1.6, "net"), gull(1, (90, 20, 350, 260), 1.6, "grab")
place(bg, near, 236, 700, 22, rot=-6, blur=.6)
place(bg, far, 84, 500, 78, blur=.8)
place(bg, far2, 50, 372, 128, blur=.7)
bg.convert("RGB").save(M / "care-hormone-gulls.png")

p = cv2.cvtColor(np.asarray(Image.open(M / "care-peptides-try6.jpg").convert("RGB")).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
warm = np.clip((p[..., 2] - 2) / 10, 0, 1)
p[..., 2] -= 6.5 * warm + 1.2 * (1 - warm); p[..., 1] -= 1.6 * warm + 2.2 * (1 - warm)   # clean cool skin, faint teal ice
o = np.clip(cv2.cvtColor(p, cv2.COLOR_LAB2RGB), 0, 1)
Image.fromarray((o * 255).astype(np.uint8)).crop((0, 20, 1000, 1270)).save(M / "care-peptides-final.png")
