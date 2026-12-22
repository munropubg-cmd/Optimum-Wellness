"""
Finishing pass for the generated cut-outs and product shots (no credits).

  phone  : draws an intake screen onto the green screen of cut-phone2 (perspective fitted to the screen,
           masked by the exact green area so the Dynamic Island and bezels stay on top), then cuts it out.
  cutout : removes the plain gray backgrounds -> public/images/cutouts/*.webp
  shots  : crops the three skincare shots so every product shares the same centre, base line and height.

Run from site/:  python -I scripts/finish-cutouts.py [phone] [cutout] [shots]
"""
import pathlib, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
GEN = ROOT / "public/images/gen"
CUT = ROOT / "public/images/cutouts"
FONTS = "C:/Windows/Fonts/"
NAVY, TEAL, MINT, CLOUD, INK = (13, 42, 71), (42, 157, 143), (221, 241, 237), (240, 246, 255), (90, 100, 115)


def font(name, size):
    return ImageFont.truetype(FONTS + name, size)


def intake_ui(W=1170, H=2532):
    """An intake screen at iPhone resolution."""
    ui = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(ui)
    d.text((96, 70), "9:41", font=font("seguisb.ttf", 50), fill=NAVY)
    for i in range(4):
        d.rounded_rectangle([W - 240 + i * 22, 98 - i * 8, W - 228 + i * 22, 112], 3, fill=NAVY)
    d.rounded_rectangle([W - 140, 84, W - 70, 114], 9, outline=NAVY, width=4)
    d.rounded_rectangle([W - 134, 90, W - 92, 108], 5, fill=NAVY)

    x = 96
    d.text((x, 300), "Step 1 of 3", font=font("seguisb.ttf", 44), fill=TEAL)
    d.rounded_rectangle([x, 380, W - x, 394], 7, fill=(227, 237, 249))
    d.rounded_rectangle([x, 380, x + (W - 2 * x) // 3, 394], 7, fill=TEAL)
    d.text((x, 470), "A few questions", font=font("seguisb.ttf", 96), fill=NAVY)
    d.text((x, 585), "about you", font=font("seguisb.ttf", 96), fill=NAVY)
    d.text((x, 730), "Takes a few minutes. Your answers", font=font("segoeui.ttf", 46), fill=INK)
    d.text((x, 792), "go to a licensed provider.", font=font("segoeui.ttf", 46), fill=INK)

    rows = ["Health history", "Current medications", "What you'd like help with"]
    for i, r in enumerate(rows):
        y = 940 + i * 230
        on = i == 0
        d.rounded_rectangle([x, y, W - x, y + 190], 48, fill=MINT if on else CLOUD, outline=TEAL if on else None, width=4)
        cy = y + 95
        if on:
            d.ellipse([x + 52, cy - 30, x + 112, cy + 30], fill=TEAL)
            d.line([(x + 68, cy + 1), (x + 79, cy + 13), (x + 98, cy - 12)], fill=(255, 255, 255), width=8)
        else:
            d.ellipse([x + 52, cy - 30, x + 112, cy + 30], outline=(170, 182, 198), width=5)
        d.text((x + 150, cy - 34), r, font=font("segoeui.ttf", 56), fill=NAVY if on else INK)

    d.rounded_rectangle([x, 1720, W - x, 1890], 85, fill=TEAL)
    t, f = "Continue", font("seguisb.ttf", 60)
    d.text(((W - d.textlength(t, font=f)) / 2, 1765), t, font=f, fill=(255, 255, 255))
    t, f = "Private and secure", font("segoeui.ttf", 42)
    d.text(((W - d.textlength(t, font=f)) / 2, 1960), t, font=f, fill=(150, 160, 175))
    d.rounded_rectangle([W // 2 - 200, H - 60, W // 2 + 200, H - 46], 7, fill=NAVY)
    return ui


def phone():
    src = np.asarray(Image.open(GEN / "cut-phone3.jpg").convert("RGB"))
    r, g, b = [src[..., i].astype(int) for i in range(3)]
    green = ((g > 140) & (g - r > 60) & (g - b > 60)).astype(np.uint8) * 255
    n, lab, stats, _ = cv2.connectedComponentsWithStats(green)
    biggest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    screen = (lab == biggest).astype(np.uint8) * 255
    # Fill the Dynamic Island hole for the shape fit, but keep it out of the paint mask.
    cnts, _ = cv2.findContours(screen, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    rect = cv2.minAreaRect(cnts[0])
    box = cv2.boxPoints(rect)
    # Order corners tl, tr, br, bl.
    s, dif = box.sum(1), np.diff(box, axis=1).ravel()
    quad = np.array([box[s.argmin()], box[dif.argmin()], box[s.argmax()], box[dif.argmax()]], np.float32)
    ui = np.asarray(intake_ui())
    h, w = ui.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), quad)
    warped = cv2.warpPerspective(ui, M, (src.shape[1], src.shape[0]), flags=cv2.INTER_AREA)
    # Paint mask: the green screen grown by 2px to swallow green fringe; the island stays (it is not green).
    paint = cv2.dilate(screen, np.ones((5, 5), np.uint8))
    filled = np.zeros_like(screen)
    cv2.drawContours(filled, cnts, 0, 255, -1)
    island = cv2.subtract(filled, screen)
    island = cv2.dilate(island, np.ones((3, 3), np.uint8))
    paint = cv2.subtract(paint, island)
    alpha = cv2.GaussianBlur(paint, (3, 3), 0).astype(float)[..., None] / 255
    out = (warped * alpha + src * (1 - alpha)).astype(np.uint8)
    # Any remaining green fringe at the bezel edge -> neutral dark.
    rr, gg, bb = [out[..., i].astype(int) for i in range(3)]
    spill = (gg - np.maximum(rr, bb) > 40)
    out[spill] = [30, 32, 36]
    Image.fromarray(out[:1010]).save(GEN / "cut-phone3-screen.jpg", quality=95)  # crop below the fingers: little hand
    print("phone screen fitted", rect)


def cutout():
    from rembg import remove, new_session
    CUT.mkdir(parents=True, exist_ok=True)
    jobs = {"cut-phone3-screen": ("phone", "u2net"), "cut-box-stool": ("box-stool", "isnet-general-use"),
            "cut-mortar": ("mortar", "isnet-general-use"), "cut-cartons": ("cartons", "isnet-general-use"),
            "cut-woman-bottle": ("woman-bottle", "isnet-general-use")}
    if len(sys.argv) > 2:
        jobs = {k: v for k, v in jobs.items() if v[0] in sys.argv[2:]}
    for src, (name, model) in jobs.items():
        im = Image.open(GEN / f"{src}.jpg").convert("RGB")
        # u2net keeps pale skin against the gray; isnet gives cleaner object and hair edges.
        out = remove(im, session=new_session(model), alpha_matting=model != "u2net", alpha_matting_foreground_threshold=240,
                     alpha_matting_background_threshold=12, alpha_matting_erode_size=8)
        out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox())
        out.save(CUT / f"{name}.webp", quality=92, method=6)
        print("cutout", name, out.size)


# Product bbox in each 1024x1280 shot: (centre x, base y, height). Crops make height 58% of frame, base at 81.7%.
SHOTS = {"shot-tube": (512, 1046, 746), "shot-jar": (526, 924, None), "shot-pump": (512, 1000, 620)}


def shots():
    zoom = 620 / 746  # pump and jar move closer by the same amount, so they match the tube.
    for name, (cx, base, _) in SHOTS.items():
        im = Image.open(GEN / f"{name}.jpg").convert("RGB")
        z = 1.0 if name == "shot-tube" else zoom
        cw, ch = 1024 * z, 1280 * z
        top = base - 0.817 * ch
        left = cx - cw / 2
        left = min(max(left, 0), 1024 - cw)
        top = min(max(top, 0), 1280 - ch)
        out = im.crop((round(left), round(top), round(left + cw), round(top + ch))).resize((1024, 1280), Image.LANCZOS)
        out.save(GEN / f"{name}.webp", quality=86, method=6)
        print("shot", name, round(left), round(top), round(cw))




# Label areas on the aligned 1024x1280 skincare shots: centre x, top y, width, and the lines to set.
SHOT_LABELS = {
    "shot-tube": dict(cx=514, top=470, w=175, name=["Tretinoin"], form="Topical cream", k=1.0),
    "shot-jar": dict(cx=512, top=810, w=250, name=["Tretinoin", "Hyaluronate"], form="Topical cream", k=0.72),
    "shot-pump": dict(cx=512, top=640, w=135, name=["Azelaic Acid", "Niacinamide"], form="Topical cream", k=0.7),
}


def shot_labels():
    """Typesets the same label style as the packshots onto the generated skincare products."""
    for name, L in SHOT_LABELS.items():
        base = Image.open(GEN / f"{name}.webp").convert("RGBA")
        ink = Image.new("RGBA", base.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ink)
        cx, y, w, k = L["cx"], L["top"], L["w"], L["k"]

        def centred(text, f, fill, track=0.0):
            tw = sum(d.textlength(c, font=f) for c in text) + track * f.size * (len(text) - 1) if track else d.textlength(text, font=f)
            x = cx - tw / 2
            if not track:
                d.text((x, y), text, font=f, fill=fill)
            else:
                for c in text:
                    d.text((x, y), c, font=f, fill=fill)
                    x += d.textlength(c, font=f) + track * f.size

        mint, white, soft = (143, 211, 201, 235), (255, 255, 255, 236), (255, 255, 255, 165)
        f = font("seguisb.ttf", int(20 * k))
        centred("COMPOUNDED", f, mint, 0.22)
        y += int(20 * k * 1.9)
        for line in L["name"]:
            size = int(60 * k)
            while d.textlength(line, font=font("seguisb.ttf", size)) > w and size > 12:
                size -= 1
            f = font("seguisb.ttf", size)
            centred(line, f, white)
            y += int(size * 1.12)
        y += int(14 * k)
        d.rectangle([cx - 30 * k, y, cx + 30 * k, y + 4 * k], fill=mint)
        y += int(26 * k)
        f = font("seguisb.ttf", int(19 * k))
        centred(L["form"].upper(), f, white, 0.16)
        y += int(19 * k * 1.8)
        centred("Rx only", font("segoeuib.ttf", int(22 * k)), soft)
        ink = ink.filter(ImageFilter.GaussianBlur(0.35))
        out = Image.alpha_composite(base, ink).convert("RGB")
        out.save(GEN / f"{name}-label.webp", quality=88, method=6)
        print("labelled", name)


if __name__ == "__main__":
    job = sys.argv[1] if len(sys.argv) > 1 else None
    for j in [job] if job else ["phone", "cutout", "shots"]:
        {"phone": phone, "cutout": cutout, "shots": shots, "labels": shot_labels}[j]()
