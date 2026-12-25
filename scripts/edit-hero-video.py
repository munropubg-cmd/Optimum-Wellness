"""
Cuts the hero film from the clips in ../hero-trimmer/clips (untouched copies of the user's downloads).

  man      : eyes closed in the ice bath, opens them, the camera goes through the pupil into the bloodstream (trimmed)
  skincare : wind through her hair
  street   : one still woman, the crowd moving past
  river    : curly hair, late sun by the river
  lake     : sunset water

Which part of each clip is used, and the order, live in scripts/hero-shots.json (the trimmer writes it too).

Hard cuts, 1920x1080 at the clips' own 24 fps, no audio, H.264 at near-lossless quality.
The trimmer (../hero-trimmer/server.py) imports render() from here, so both make identical files.

Run from anywhere:  python -I site/scripts/edit-hero-video.py
"""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLIPS = ROOT.parent / "hero-trimmer" / "clips"
OUT = ROOT / "public/videos/hero.mp4"
POSTER = ROOT / "public/images/stock/hero-poster.webp"
PICKS = pathlib.Path(__file__).with_name("hero-shots.json")

# (clip, start, end) in seconds, in playing order
SHOTS = [tuple(x) for x in json.loads(PICKS.read_text())]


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
