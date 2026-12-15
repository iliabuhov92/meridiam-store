"""Encode finished render frames while Blender is working; validate all at completion."""
from pathlib import Path
import subprocess,time,os
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/orbit'
ff=os.environ.get('MERIDIAM_FFMPEG','/tmp/store-video-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v7.1')
expected=[f'{i:03}' for i in range(240)]+['graphite']
while True:
    count=0
    for name in expected:
        src=OUT/f'{name}.png'; dst=OUT/f'{name}.webp'
        if dst.exists():count+=1;continue
        if not src.exists() or time.time()-src.stat().st_mtime<2:continue
        temp=OUT/f'{name}.tmp.webp'
        result=subprocess.run([ff,'-v','error','-y','-i',str(src),'-frames:v','1','-c:v','libwebp','-quality','90',str(temp)],capture_output=True)
        if result.returncode==0:temp.replace(dst);count+=1
    print('ENCODED',count,'/ 241',flush=True)
    if count==241:break
    time.sleep(8)
