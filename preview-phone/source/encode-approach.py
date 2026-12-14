"""Encode the 41 camera approach frames; set MERIDIAM_FFMPEG if required."""
from pathlib import Path
import os, subprocess
root=Path(__file__).resolve().parents[1]/'assets/approach'
ffmpeg=os.environ.get('MERIDIAM_FFMPEG','ffmpeg')
for i in range(41):
 subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',str(root/f'{i:03}.png'),'-c:v','libwebp','-quality','88',str(root/f'{i:03}.webp')],check=True)
print('41 transparent WebP frames encoded.')
