"""Encode 121 real camera positions as alpha-preserving WebP delivery frames."""
from pathlib import Path
import os, subprocess
folder=Path(__file__).resolve().parents[1]/'assets/approach-v2'
ffmpeg=os.environ.get('MERIDIAM_FFMPEG','ffmpeg')
for i in range(121):
 subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',str(folder/f'{i:03}.png'),'-c:v','libwebp','-quality','90',str(folder/f'{i:03}.webp')],check=True)
print('Encoded 121 frames:',sum(p.stat().st_size for p in folder.glob('*.webp')),'bytes')
