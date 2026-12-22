"""
Free (no credits) image work on top of generated or labelled assets.

  skin   : places the labelled skincare packs into the three empty generated scenes, all at the same
           base point and size, with a contact shadow and a soft shadow cast to the right (light from the left).
  cutout : removes the plain backgrounds from cut-phone / cut-doctor with rembg -> transparent webp.
  pharmacy : groups three labelled packs into one transparent image for the "Licensed pharmacy" card.

Run from site/:  python -I scripts/compose-images.py [skin] [cutout] [pharmacy]
"""
import pathlib, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
GEN = ROOT / "public/images/gen"
LAB = ROOT / "public/images/products/labelled"
CUT = ROOT / "public/images/cutouts"


def pack(slug):
    im = Image.open(LAB / f"{slug}.webp").convert("RGBA")
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())


# scene file, product slug. Every pack stands with its base at BASE and fits inside FIT.
SCENES = [("skin-bath", "tretinoin"), ("skin-bedroom", "tretinoin-hyaluronate"), ("skin-kitchen", "azelaic-acid-niacinamide")]
BASE = (512, 985)
FIT = (440, 560)


def skin():
    for scene, slug in SCENES:
        bg = Image.open(GEN / f"{scene}.jpg").convert("RGBA")
        p = pack(slug)
        sc = min(FIT[0] / p.width, FIT[1] / p.height)
        p = p.resize((round(p.width * sc), round(p.height * sc)), Image.LANCZOS)
        x, y = BASE[0] - p.width // 2, BASE[1] - p.height

        shadow = Image.new("L", bg.size, 0)
        d = ImageDraw.Draw(shadow)
        # Soft cast shadow falling to the right along the surface.
        d.ellipse([x + p.width * 0.25, BASE[1] - 22, x + p.width * 1.45, BASE[1] + 26], fill=95)
        shadow = shadow.filter(ImageFilter.GaussianBlur(26))
        # Tight contact shadow right under the base.
        contact = Image.new("L", bg.size, 0)
        ImageDraw.Draw(contact).ellipse([x + 6, BASE[1] - 10, x + p.width - 6, BASE[1] + 12], fill=170)
        contact = contact.filter(ImageFilter.GaussianBlur(7))
        dark = Image.new("RGBA", bg.size, (40, 46, 58, 0))
        for m in (shadow, contact):
            layer = dark.copy()
            layer.putalpha(m)
            bg = Image.alpha_composite(bg, layer)

        bg.alpha_composite(p, (x, y))
        out = bg.convert("RGB")
        out.save(GEN / f"{scene}-product.webp", quality=86, method=6)
        print("scene", scene, "<-", slug)


def cutout():
    from rembg import remove, new_session
    sess = new_session("isnet-general-use")
    CUT.mkdir(parents=True, exist_ok=True)
    for name in ("cut-phone", "cut-doctor"):
        im = Image.open(GEN / f"{name}.jpg").convert("RGB")
        out = remove(im, session=sess, alpha_matting=True, alpha_matting_foreground_threshold=240,
                     alpha_matting_background_threshold=12, alpha_matting_erode_size=8)
        out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox())
        out.save(CUT / f"{name.replace('cut-', '')}.webp", quality=92, method=6)
        print("cutout", name, out.size)


def pharmacy():
    # Box behind on the left, bottle centre, vial front right: one family of packs.
    items = [("compounded-glutathione", 760, (170, 0)), ("minoxidil", 560, (430, 200)), ("compounded-semaglutide", 470, (700, 290))]
    W, H = 1240, 780
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for slug, h, (x, y_off) in items:
        p = pack(slug)
        p = p.resize((round(p.width * h / p.height), h), Image.LANCZOS)
        y = H - p.height
        sh = Image.new("L", (W, H), 0)
        ImageDraw.Draw(sh).ellipse([x + 10, H - 26, x + p.width - 10, H - 4], fill=120)
        sh = sh.filter(ImageFilter.GaussianBlur(9))
        layer = Image.new("RGBA", (W, H), (13, 42, 71, 0))
        layer.putalpha(sh)
        canvas = Image.alpha_composite(canvas, layer)
        canvas.alpha_composite(p, (x, y))
    canvas = canvas.crop(canvas.getchannel("A").getbbox())
    CUT.mkdir(parents=True, exist_ok=True)
    canvas.save(CUT / "pharmacy.webp", quality=92, method=6)
    print("pharmacy", canvas.size)


if __name__ == "__main__":
    for job in sys.argv[1:] or ["skin", "cutout", "pharmacy"]:
        {"skin": skin, "cutout": cutout, "pharmacy": pharmacy, "phone": lambda: None}[job]()


def phone_screen():
    """Typesets a small intake screen and warps it onto the blank glass of the phone cut-out."""
    import numpy as np
    from PIL import ImageFont
    src = CUT / "phone.webp"
    ph = Image.open(src).convert("RGBA")
    a = np.asarray(ph).astype(int)
    white = (a[..., 0] > 236) & (a[..., 1] > 236) & (a[..., 2] > 236) & (a[..., 3] > 250)
    ys, xs = np.nonzero(white)
    s, d = xs + ys, xs - ys
    tl = (xs[s.argmin()], ys[s.argmin()]); br = (xs[s.argmax()], ys[s.argmax()])
    tr = (xs[d.argmax()], ys[d.argmax()]); bl = (xs[d.argmin()], ys[d.argmin()])
    W, H = 600, 1100
    ui = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    dr = ImageDraw.Draw(ui)
    F = lambda n, sz: ImageFont.truetype(f"C:/Windows/Fonts/{n}", sz)
    dr.text((48, 110), "YOUR INTAKE", font=F("seguisb.ttf", 26), fill=(31, 127, 116))
    dr.text((48, 150), "A few questions", font=F("seguisb.ttf", 50), fill=(13, 42, 71))
    dr.text((48, 210), "about you", font=F("seguisb.ttf", 50), fill=(13, 42, 71))
    dr.rounded_rectangle([48, 300, W - 48, 308], 4, fill=(227, 237, 249))
    dr.rounded_rectangle([48, 300, 48 + (W - 96) // 3, 308], 4, fill=(42, 157, 143))
    rows = ["Health history", "Current medications", "What you'd like help with"]
    for i, r in enumerate(rows):
        y = 360 + i * 120
        on = i == 0
        dr.rounded_rectangle([48, y, W - 48, y + 96], 24, fill=(221, 241, 237) if on else (240, 246, 255))
        dr.ellipse([76, y + 34, 104, y + 62], fill=(42, 157, 143) if on else None, outline=(42, 157, 143) if on else (170, 182, 198), width=3)
        dr.text((126, y + 28), r, font=F("segoeui.ttf", 30), fill=(13, 42, 71) if on else (90, 100, 115))
    dr.rounded_rectangle([48, 760, W - 48, 850], 45, fill=(42, 157, 143))
    t = "Continue"; f = F("seguisb.ttf", 32)
    dr.text(((W - dr.textlength(t, font=f)) / 2, 784), t, font=f, fill=(255, 255, 255))
    dr.text((48, 900), "Private and secure. Reviewed by", font=F("segoeui.ttf", 24), fill=(120, 130, 145))
    dr.text((48, 932), "a licensed provider.", font=F("segoeui.ttf", 24), fill=(120, 130, 145))

    # Perspective map: output quad (tl, tr, br, bl) <- UI rectangle.
    def coeffs(dst, srcq):
        m = []
        for (x, y), (u, v) in zip(dst, srcq):
            m.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); m.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        A = np.array(m, float); B = np.array([c for p in srcq for c in p], float)
        return np.linalg.solve(A, B).tolist()
    dst = [tl, tr, br, bl]
    c = coeffs(dst, [(0, 0), (W, 0), (W, H), (0, H)])
    warped = ui.transform(ph.size, Image.PERSPECTIVE, c, Image.BICUBIC)
    mask = Image.fromarray((white * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3))
    warped.putalpha(Image.composite(warped.getchannel("A"), Image.new("L", ph.size, 0), mask))
    out = Image.alpha_composite(ph, warped)
    out.save(CUT / "phone-intake.webp", quality=92, method=6)
    print("phone screen", tl, tr, br, bl)


if __name__ == "__main__" and "phone" in sys.argv:
    phone_screen()
