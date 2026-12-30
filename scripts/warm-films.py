"""
Warm versions of the films (final revision round, December 30, 2026, sections 2 and 6).

Hero: the rotating film that was live around December 28 (hero.mp4 v9: ice bath, eye, blood cells, wind in her hair, woman
in the water, river) without the street scene, every scene graded to brown, cream and gold.
DNA: the strand from the first preview, mapped to brown and gold, as a seamless loop.

Run from site/:  python -I scripts/warm-films.py hero|dna|skincare
"""
import pathlib, runpy, subprocess, sys, tempfile
import numpy as np

w = runpy.run_path("scripts/warm-grade.py", run_name="lib")
tmp = pathlib.Path(pathlib.Path(tempfile.mkdtemp(dir=".")).name)  # relative path: ffmpeg filters cannot take a drive letter
FF = ["ffmpeg", "-v", "error", "-y"]
X264 = ["-an", "-c:v", "libx264", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]

BATH = dict(warmth=9, tint=12, olive=1.5, amber=0.0, hue=54, reds=38)
EYE = dict(warmth=15, tint=12, olive=7, amber=0.3, hue=54, reds=34)  # blue iris to hazel
BLOOD = dict(warmth=16, tint=12, olive=6, amber=0.78, hue=52, reds=8)  # blood cells to copper


SKIN = dict(warmth=1, tint=9, olive=0, mix=0.8)  # already a warm shot: her skin and hair stay as filmed, only the blue sky is calmed
STREET = (13.083, 15.083)  # walking scene, cut from the film


def between(a, b, t):
    return {k: a[k] + (b[k] - a[k]) * t for k in a}


# (start, end) in seconds: grade. The move into the eye is one unbroken shot, so its grade deepens frame by frame.
HERO = [
    (0, 2.5, BATH),
    *[(2.5 + i / 12, 2.5 + (i + 1) / 12, between(BATH, EYE, (i + 1) / 16)) for i in range(15)],
    (3.75, 4.5, EYE),
    *[(4.5 + i / 24, 4.5 + (i + 1) / 24, between(EYE, BLOOD, (i + 1) / 13)) for i in range(12)],
    (5.0, 7.375, BLOOD),
    (7.375, 10.125, SKIN),
    (10.125, 13.083, dict(warmth=7, tint=5)),
    (15.083, 99, dict(warmth=9, tint=7, olive=0.5)),
]


def git(path, ref):
    f = tmp / pathlib.Path(path).name
    f.write_bytes(subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True, check=True).stdout)
    return f.as_posix()


def hero():
    src = git("public/videos/hero.mp4", "68aaa5e")
    chain = []
    for i, (a, b, kw) in enumerate(HERO):
        w["cube"](tmp / f"h{i}.cube", **kw)
        chain.append(f"lut3d=file={(tmp / f'h{i}.cube').as_posix()}:enable='gte(t,{a - 0.01})*lt(t,{b - 0.01})'")
    subprocess.run([*FF, "-i", src, "-vf", "format=gbrp," + ",".join(chain) + f",select='not(between(t,{STREET[0] - 0.01},{STREET[1] - 0.02}))',setpts=N/24/TB", *X264, "-crf", "22", "public/videos/hero.mp4"], check=True)
    subprocess.run([*FF, "-i", "public/videos/hero.mp4", "-frames:v", "1", "-quality", "88", "public/images/stock/hero-poster.webp"], check=True)


def skincare():
    src = git("public/videos/sections/skincare.mp4", "navy-teal-v1")
    w["cube"](tmp / "s.cube", **SKIN)
    subprocess.run([*FF, "-i", src, "-vf", f"format=gbrp,lut3d=file={(tmp / 's.cube').as_posix()}", *X264, "-crf", "22", "public/videos/sections/skincare.mp4"], check=True)
    subprocess.run([*FF, "-i", "public/videos/sections/skincare.mp4", "-frames:v", "1", "-quality", "86", "public/images/stock/sec-skincare-poster.webp"], check=True)


def dna():
    stops = [(0, (14, 11, 9)), (0.13, (29, 24, 20)), (0.22, (52, 40, 29)), (0.42, (138, 100, 48)), (0.65, (218, 180, 108)), (0.85, (243, 223, 168)), (1, (255, 248, 232))]
    n = 33
    g = np.linspace(0, 1, n)
    b, gr, r = np.meshgrid(g, g, g, indexing="ij")
    lum = (0.299 * r + 0.587 * gr + 0.114 * b).ravel()
    out = np.stack([np.interp(lum, [s for s, _ in stops], [c[k] / 255 for _, c in stops]) for k in range(3)], -1)
    (tmp / "d.cube").write_text(f"LUT_3D_SIZE {n}\n" + "\n".join("%.5f %.5f %.5f" % tuple(v) for v in out))
    src = git("public/videos/clip-peptides.mp4", "navy-teal-v1")
    # Forward then back, so the strand turns gently and never jumps.
    graph = f"[0:v]trim=0:6,setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,format=gbrp,lut3d=file={(tmp / 'd.cube').as_posix()},split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]"
    subprocess.run([*FF, "-i", src, "-filter_complex", graph, "-map", "[v]", *X264, "-crf", "23", "public/videos/sections/dna.mp4"], check=True)
    subprocess.run([*FF, "-i", "public/videos/sections/dna.mp4", "-frames:v", "1", "-quality", "86", "public/images/stock/dna-poster.webp"], check=True)


for job in sys.argv[1:]:
    {"hero": hero, "dna": dna, "skincare": skincare}[job]()
for f in tmp.iterdir():
    f.unlink()
tmp.rmdir()
