"""
Cuts the hero film from the four clips in ../hero-trimmer/clips (untouched copies of the user's downloads).

  man      : eyes closed in the ice bath, opens them, the camera goes through the pupil into the bloodstream (trimmed)
  skincare : wind through her hair
  street   : one still woman, the crowd moving past
  lake     : sunset water

Hard cuts, 1920x1080 at the clips' own 24 fps, no audio, H.264 at near-lossless quality.
The trimmer (../hero-trimmer/server.py) imports render() from here, so both make identical files.

Run from anywhere:  python -I site/scripts/edit-hero-video.py
"""
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLIPS = ROOT.parent / "hero-trimmer" / "clips"
OUT = ROOT / "public/videos/hero.mp4"
POSTER = ROOT / "public/images/stock/hero-poster.webp"
NAMES = ("man", "skincare", "street", "lake")

# (clip, start, end) in seconds, in playing order
SHOTS = [("man", 0.0, 6.4), ("skincare", 1.0, 3.5), ("street", 1.3, 3.4), ("lake", 0.5, 2.9)]


def render(shots, out, crf=17):
    args, parts = [], []
    for i, (name, start, end) in enumerate(shots):
        args += ["-i", str(CLIPS / f"{name}.mp4")]
        parts.append(
            f"[{i}:v]trim=start={start:.3f}:end={end:.3f},setpts=PTS-STARTPTS,fps=24,"
            f"scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[v{i}]"
        )
    joined = "".join(f"[v{i}]" for i in range(len(shots)))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", f"{';'.join(parts)};{joined}concat=n={len(shots)}:v=1:a=0[out]",
         "-map", "[out]", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-profile:v", "high",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
        check=True,
    )


def poster(video, out):
    from PIL import Image
    png = out.with_suffix(".png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-frames:v", "1", str(png)], check=True)
    Image.open(png).convert("RGB").save(out, quality=90, method=6)
    png.unlink()


if __name__ == "__main__":
    render(SHOTS, OUT)
    poster(OUT, POSTER)
    print("hero video", OUT.stat().st_size // 1024, "KB")
