"""Encode the existing original orbit frames as an 8-second seamless hero loop."""
from pathlib import Path
import os,subprocess
base=Path(__file__).resolve().parents[1]
subprocess.run([os.environ.get('MERIDIAM_FFMPEG','ffmpeg'),'-hide_banner','-loglevel','error','-y','-f','lavfi','-i','color=c=0xeff0f2:s=768x1024:r=30,format=rgba','-framerate','30','-i',str(base/'assets/orbit/%03d.png'),'-filter_complex','[0:v][1:v]overlay=shortest=1:format=rgb,scale=768:1024:out_color_matrix=bt709:out_range=tv,format=yuv420p[v]','-map','[v]','-frames:v','240','-c:v','libx264','-preset','slow','-crf','18','-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-an',str(base/'assets/hero-orbit.mp4')],check=True)

