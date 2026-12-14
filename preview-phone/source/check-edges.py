"""Check top and side alpha boundaries of every delivery frame. Bottom crop is intentional."""
from pathlib import Path
import os,subprocess
folder=Path(__file__).resolve().parents[1]/'assets/approach-v2'
filters='[0:v]alphaextract,split=3[a][b][c];[a]crop=1:1000:0:0:exact=1[l];[b]crop=1:1000:999:0:exact=1[r];[c]crop=1000:1:0:0:exact=1,transpose=1[t];[l][r][t]hstack=inputs=3[out]'
raw=subprocess.check_output([os.environ.get('MERIDIAM_FFMPEG','ffmpeg'),'-hide_banner','-loglevel','error','-framerate','1','-i',str(folder/'%03d.webp'),'-filter_complex',filters,'-map','[out]','-frames:v','121','-f','rawvideo','-pix_fmt','gray','-'])
assert len(raw)==121*3000, 'Missing or incorrectly sized frames'
bad=[i for i in range(121) if max(raw[i*3000:(i+1)*3000])>0]
assert not bad,f'Non-transparent top/side boundaries: {bad}'
print('PASS: all 121 WebP frames have transparent top, left and right boundaries.')
