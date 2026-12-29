"""Hero film: the client's calm lake scene as one seamless loop (plays forward, then back), woman moved right of centre so the
headline has open water. Run from site/: python -I scripts/make-hero-loop.py <clip.mp4>"""
import subprocess
import sys

src = sys.argv[1]
frame = "crop=iw*0.90:ih*0.90:0:ih*0.05,scale=1920:1080:flags=lanczos,unsharp=5:5:0.45,setsar=1"
graph = f"[0:v]{frame},split[a][b];[b]reverse,trim=start_frame=1:end_frame=119,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1[v]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "slow",
                "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "public/videos/hero.mp4"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "public/videos/hero.mp4", "-frames:v", "1", "-quality", "88", "public/images/stock/hero-poster.webp"], check=True)
