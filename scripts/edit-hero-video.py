"""
Cuts the hero film from the clips in the user's Downloads folder.

  0.0 - 2.5s : four scenes side by side (each a 480px-wide slice centred on its subject)
  2.5 - 3.3s : the third slice (beach, walking with the mat) widens until it fills the frame, while the
               other slices keep playing underneath; the beach footage never cuts, it just keeps rolling
  then       : the beach clip continues full width, then couple, lake, towel, tennis and shower, ~2s each, hard cuts.
               The loop returns to the split.

Output: public/videos/hero.mp4 (1920x1080, 25fps, no audio, H.264, faststart) and public/images/stock/hero-poster.webp

Run from site/:  python -I scripts/edit-hero-video.py
"""
import pathlib, subprocess, tempfile

import cv2
import numpy as np

DL = pathlib.Path("C:/Users/umers/Downloads")
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/videos/hero.mp4"
POSTER = ROOT / "public/images/stock/hero-poster.webp"
W, H, FPS = 1920, 1080, 25
COL = W // 4

CLIPS = {
    "tennis": "Woman_smiling_for_brand_video_9975fdba_1080p.mp4",
    "lake": "Woman_posing_for_brand_video_395f6581_1080p.mp4",
    "shower": "5263511-uhd_3840_2160_25fps.mp4",
    "beach": "8534975-uhd_3840_2160_25fps.mp4",
    "towel": "6810363-uhd_4096_2160_24fps.mp4",
    "couple": "8918840-uhd_4096_2160_25fps.mp4",
}

SPLIT = 2.5
EXPAND = 0.8
EXPANDING = 2  # index of the slice that opens up (the beach)
# (clip, start, subject centre as a fraction of the frame width)
COLUMNS = [("tennis", 0.0, 0.47), ("lake", 1.0, 0.56), ("beach", 0.0, 0.42), ("couple", 2.0, 0.57)]
# Full-width moments after the expand. The first one carries on the beach clip from where the expand ends.
BEACH_ON = COLUMNS[EXPANDING][1] + SPLIT + EXPAND
# Order: beach (carries on from the expand), couple, hormone therapy (lake), towel, tennis, shower last.
SHOTS = [("beach", BEACH_ON, 1.9), ("couple", 6.0, 2.2), ("lake", 2.8, 2.1), ("towel", 10.8, 2.0), ("tennis", 2.6, 2.0), ("shower", 0.2, 2.0)]

NORM = f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1"
ENC = ["-an", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def col_x(cx: float) -> int:
    return max(0, min(W - COL, round(cx * W - COL / 2)))


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def render_split(path):
    args, parts = [], []
    for i, (name, start, cx) in enumerate(COLUMNS):
        args += ["-ss", str(start), "-t", str(SPLIT), "-i", str(DL / CLIPS[name])]
        parts.append(f"[{i}:v]{NORM},crop={COL}:{H}:{col_x(cx)}:0,setpts=PTS-STARTPTS[c{i}]")
    seams = ",".join(f"drawbox=x={COL * k - 1}:y=0:w=2:h={H}:color=0x0D2A47@0.6:t=fill" for k in (1, 2, 3))
    parts.append(f"[c0][c1][c2][c3]hstack=inputs=4,{seams}[out]")
    ff(*args, "-filter_complex", ";".join(parts), "-map", "[out]", *ENC, str(path))


class Frames:
    """Reads a clip at FPS from a start time, normalised to W x H (cover-fit, centred)."""

    def __init__(self, name, start):
        self.cap = cv2.VideoCapture(str(DL / CLIPS[name]))
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.cap.set(cv2.CAP_PROP_POS_MSEC, start * 1000)
        self.pos, self.frame = -1, None

    def at(self, k):
        want = int(round(k / FPS * self.fps))
        while self.pos < want:
            ok, f = self.cap.read()
            if not ok:
                break
            self.frame, self.pos = f, self.pos + 1
        f = self.frame
        h, w = f.shape[:2]
        s = max(W / w, H / h)
        f = cv2.resize(f, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
        y0, x0 = (f.shape[0] - H) // 2, (f.shape[1] - W) // 2
        return f[y0 : y0 + H, x0 : x0 + W]


def ease(t):
    return 4 * t**3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


def render_expand(path):
    """The beach slice widens to full frame; its footage slides from the slice crop to the full frame as it opens."""
    srcs = [Frames(name, start + SPLIT) for name, start, _ in COLUMNS]
    n = round(EXPAND * FPS)
    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *ENC, str(path)],
        stdin=subprocess.PIPE,
    )
    cx = col_x(COLUMNS[EXPANDING][2])
    slot = EXPANDING * COL
    navy = np.array([71, 42, 13], np.float32)
    for k in range(n):
        e = ease((k + 1) / n)
        frame = np.zeros((H, W, 3), np.uint8)
        for i, (_, _, ccx) in enumerate(COLUMNS):
            f = srcs[i].at(k)
            x = col_x(ccx)
            frame[:, i * COL : (i + 1) * COL] = f[:, x : x + COL]
        for kx in (1, 2, 3):
            seg = frame[:, COL * kx - 1 : COL * kx + 1].astype(np.float32)
            frame[:, COL * kx - 1 : COL * kx + 1] = (seg * 0.4 + navy * 0.6).astype(np.uint8)
        left = round(slot * (1 - e))
        right = round(slot + COL + (W - slot - COL) * e)
        shift = round((slot - cx) * (1 - e))  # display x = source x + shift
        beach = srcs[EXPANDING].at(k)
        # soft shadow just outside the opening panel gives it depth
        for a, b in ((max(0, left - 28), left), (right, min(W, right + 28))):
            if b > a:
                frame[:, a:b] = (frame[:, a:b].astype(np.float32) * 0.72).astype(np.uint8)
        frame[:, left:right] = beach[:, left - shift : right - shift]
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    proc.wait()


def render_shot(path, name, start, length):
    ff("-ss", str(start), "-t", str(length), "-i", str(DL / CLIPS[name]), "-vf", NORM, *ENC, str(path))


def main():
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        pieces = [tmp / "00-split.mp4", tmp / "01-expand.mp4"]
        render_split(pieces[0])
        render_expand(pieces[1])
        for i, (name, start, length) in enumerate(SHOTS):
            p = tmp / f"{i + 2:02d}-{name}.mp4"
            render_shot(p, name, start, length)
            pieces.append(p)
        # Join by re-encoding through the concat filter: every piece is reset to start at zero, so the order and
        # timing are exact (stream-copy concat can misplace pieces whose timestamps don't start at zero).
        args, labels = [], ""
        for i, p in enumerate(pieces):
            args += ["-i", str(p)]
            labels += f"[{i}:v]setpts=PTS-STARTPTS[v{i}];"
        joined = "".join(f"[v{i}]" for i in range(len(pieces)))
        ff(*args, "-filter_complex", f"{labels}{joined}concat=n={len(pieces)}:v=1:a=0[out]", "-map", "[out]", *ENC, "-movflags", "+faststart", str(OUT))
    # Poster: the opening split.
    jpg = POSTER.with_suffix(".jpg")
    ff("-ss", "1.2", "-i", str(OUT), "-frames:v", "1", str(jpg))
    from PIL import Image
    Image.open(jpg).save(POSTER, quality=82)
    jpg.unlink()
    print("hero video", OUT.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
