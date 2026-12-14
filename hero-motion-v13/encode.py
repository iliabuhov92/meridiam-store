"""Encode the original Blender frames. Set MERIDIAM_FFMPEG or install ffmpeg."""
from pathlib import Path
import os,subprocess
BASE=Path(__file__).resolve().parent;OUT=BASE.parent
import shutil
sequence=BASE/'loop';sequence.mkdir(exist_ok=True)
order=[1]*12+list(range(1,122))+list(range(72,0,-1))+[1]*11
assert len(order)==216
for i,frame in enumerate(order,1):shutil.copy2(BASE/'frames'/f'phone-{frame:04}.png',sequence/f'phone-{i:04}.png')
FFMPEG=os.environ.get('MERIDIAM_FFMPEG','ffmpeg')
def run(args):subprocess.run([FFMPEG,'-hide_banner','-loglevel','error','-y',*args],check=True)
# Correct for YUV quantisation so the decoded background matches the hero surface.
for name,w,h,crf in [('phone-hero-v13.mp4',800,1000,18),('phone-hero-mobile-v13.mp4',480,600,20)]:
 run(['-f','lavfi','-i','color=c=0xe1e4e8:s=800x1000:r=24,format=rgba','-framerate','24','-i',str(sequence/'phone-%04d.png'),'-filter_complex',f'[0:v][1:v]overlay=shortest=1:format=rgb,scale={w}:{h}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p[v]','-map','[v]','-frames:v','216','-c:v','libx264','-preset','slow','-crf',str(crf),'-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-an',str(OUT/name)])
run(['-f','lavfi','-i','color=c=0xe7e9ed:s=800x1000:r=24,format=rgba','-i',str(BASE/'frames'/'phone-0001.png'),'-filter_complex','[0:v][1:v]overlay=shortest=1:format=rgb,format=rgb24[v]','-map','[v]','-frames:v','1',str(OUT/'phone-hero-poster-v13.png')])
print('Encoded desktop/mobile H.264 films and opening-frame poster.')
