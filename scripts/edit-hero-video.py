"""
Cuts the hero film from the clips in the user's Downloads folder.

  0.0 - 2.5s : four scenes side by side (each a 480px-wide slice centred on its subject)
  then       : six full-width moments, ~2s each, hard cuts, and the loop returns to the split.

Output: public/videos/hero.mp4 (1920x1080, 25fps, no audio, H.264, faststart) and public/images/stock/hero-poster.webp

Run from site/:  python -I scripts/edit-hero-video.py
"""
import pathlib, subprocess

DL = pathlib.Path("C:/Users/umers/Downloads")
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/videos/hero.mp4"
POSTER = ROOT / "public/images/stock/hero-poster.webp"

CLIPS = {
    "tennis": "Woman_smiling_for_brand_video_9975fdba_1080p.mp4",
    "lake": "Woman_posing_for_brand_video_395f6581_1080p.mp4",
    "shower": "5263511-uhd_3840_2160_25fps.mp4",
    "beach": "8534975-uhd_3840_2160_25fps.mp4",
    "towel": "6810363-uhd_4096_2160_24fps.mp4",
    "couple": "8918840-uhd_4096_2160_25fps.mp4",
}

SPLIT = 2.5
# (clip, start, subject centre as a fraction of the frame width)
COLUMNS = [("tennis", 0.0, 0.47), ("lake", 1.0, 0.56), ("beach", 15.2, 0.47), ("couple", 2.0, 0.57)]
# (clip, start, length)
SHOTS = [("tennis", 2.6, 2.0), ("beach", 0.0, 2.2), ("shower", 0.2, 2.0), ("towel", 10.8, 2.0), ("couple", 6.0, 2.2), ("lake", 2.8, 2.1)]

NORM = "fps=25,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1"


def main():
    args, parts = [], []
    i = 0
    for name, start, cx in COLUMNS:
        args += ["-ss", str(start), "-t", str(SPLIT), "-i", str(DL / CLIPS[name])]
        x = max(0, min(1920 - 480, round(cx * 1920 - 240)))
        parts.append(f"[{i}:v]{NORM},crop=480:1080:{x}:0,setpts=PTS-STARTPTS[c{i}]")
        i += 1
    parts.append("[c0][c1][c2][c3]hstack=inputs=4,"
                 # thin dark seams between the slices
                 "drawbox=x=479:y=0:w=2:h=1080:color=0x0D2A47@0.6:t=fill,"
                 "drawbox=x=959:y=0:w=2:h=1080:color=0x0D2A47@0.6:t=fill,"
                 "drawbox=x=1439:y=0:w=2:h=1080:color=0x0D2A47@0.6:t=fill[split]")
    labels = ["[split]"]
    for name, start, length in SHOTS:
        args += ["-ss", str(start), "-t", str(length), "-i", str(DL / CLIPS[name])]
        parts.append(f"[{i}:v]{NORM},setpts=PTS-STARTPTS[s{i}]")
        labels.append(f"[s{i}]")
        i += 1
    parts.append("".join(labels) + f"concat=n={len(labels)}:v=1:a=0,format=yuv420p[out]")
    cmd = ["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(parts), "-map", "[out]", "-an",
           "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-movflags", "+faststart", str(OUT)]
    subprocess.run(cmd, check=True)
    # Poster: the opening split.
    tmp = POSTER.with_suffix(".jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1.2", "-i", str(OUT), "-frames:v", "1", str(tmp)], check=True)
    from PIL import Image
    Image.open(tmp).save(POSTER, quality=82)
    tmp.unlink()
    print("hero video", OUT.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
