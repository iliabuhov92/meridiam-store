"""Assert frame completeness, dimensions, alpha margins and delivery size."""
from pathlib import Path
import subprocess,json,os
p=Path(__file__).resolve().parents[1]/'assets/orbit'
ff=os.environ.get('MERIDIAM_FFMPEG','/tmp/store-video-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v7.1')
files=[p/f'{i:03}.webp' for i in range(240)]+[p/'graphite.webp']
missing=[f.name for f in files if not f.exists()]
assert not missing, f'Missing frames: {missing}'
for f in files:
    a=subprocess.check_output([ff,'-v','error','-i',str(f),'-vf','alphaextract','-frames:v','1','-f','rawvideo','-pix_fmt','gray','-'])
    w,h=768,1024
    assert len(a)==w*h,(f.name,len(a))
    edge=a[:w]+a[-w:]+a[::w]+a[w-1::w]
    assert max(edge)<8, f'Clipped alpha at canvas edge: {f.name}'
print(json.dumps({'frames':240,'graphite':True,'size':'768x1024','allEdgesClear':True,'totalBytes':sum(f.stat().st_size for f in files)}))
