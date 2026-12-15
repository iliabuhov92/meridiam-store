from pathlib import Path
import subprocess,os
folder=Path(__file__).resolve().parents[1]/'assets/story'
ff=os.environ.get('MERIDIAM_FFMPEG','ffmpeg')
for i in range(241):
 data=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(folder/f'{i:03}.webp'),'-vf','alphaextract,scale=720:720','-f','rawvideo','-pix_fmt','gray','-'])
 assert len(data)==720*720,i
 assert max(data[:720])==0 and max(data[::720])==0 and max(data[719::720])==0, f'Clipped edge {i}'
print('PASS: 241 frames, transparent top and side margins')
