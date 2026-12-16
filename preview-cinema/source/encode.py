import subprocess,os
from pathlib import Path
base=Path(__file__).resolve().parents[1]
ff=os.environ.get('MERIDIAM_FFMPEG','/tmp/store-video-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v7.1')
for layout,w,h in [('desktop',1280,800),('mobile',720,1000)]:
 if os.environ.get('CINEMA_ENCODE_LAYOUT') and os.environ['CINEMA_ENCODE_LAYOUT']!=layout:continue
 seq=Path('/tmp/meridiam-cinema')/layout
 output=base/'assets'/f'{layout}-fast.mp4'
 subprocess.run([ff,'-hide_banner','-loglevel','error','-y','-framerate','30','-start_number','1','-i',str(seq/'%04d.png'),'-f','lavfi','-i',f'color=c=0xeff0f2:s={w}x{h}:r=30,format=rgba','-filter_complex',f'[1:v][0:v]overlay=0:0:format=rgb:shortest=1,scale={w}:{h}:out_color_matrix=bt709:out_range=tv,format=yuv420p[v]','-map','[v]','-frames:v','360','-c:v','libx264','-preset','slow','-crf','20','-g','4','-keyint_min','4','-sc_threshold','0','-bf','0','-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-an',str(output)],check=True)
 subprocess.run([ff,'-hide_banner','-loglevel','error','-y','-i',str(output),'-frames:v','1','-c:v','libwebp','-quality','92',str(base/'assets'/f'{layout}-poster.webp')],check=True)
 print(layout,output.stat().st_size,flush=True)
