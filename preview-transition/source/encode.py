"""Compose a continuous product film from original Meridiam Blender renders.
No product pixels are generated or re-modelled. All camera poses are from orbit.
"""
from pathlib import Path
import os,subprocess,tempfile
base=Path(__file__).resolve().parents[1]
orbit=base.parent/'preview-phone/assets/orbit'
ff=os.environ.get('MERIDIAM_FFMPEG','ffmpeg')
def run(args):subprocess.run([ff,'-hide_banner','-loglevel','error','-y',*args],check=True)
def smooth(a,b):
 u=f'clip((t-{a})/({b}-{a}),0,1)'
 return f'({u}*{u}*(3-2*{u}))'
with tempfile.TemporaryDirectory(prefix='meridiam-transition-') as temp:
 seq=Path(temp)
 for n in range(240):
  u=max(0,min(1,(n/30-.8)/4.8))
  frame=round(108*(u*u*(3-2*u)))
  (seq/f'{n:03}.png').symlink_to(orbit.resolve()/f'{frame:03}.png')
 for name,w,h,ph,sx,ex,gx,cy in [('desktop',1280,800,740,.35,.72,.65,.55),('mobile',720,1000,780,.27,.50,.73,.62)]:
  pw=round(ph*.75)//2*2
  move=smooth(.8,2.6);leave=smooth(.8,1.9)
  # Both devices move together; silver rotates throughout the handoff.
  px=f'{w}*({sx}+({ex}-{sx})*{move})-{pw}/2'
  gpx=f'{w}*({gx}+1.2*{leave})-{pw}/2'
  py=f'{h}*{cy}-{ph}/2'
  primary_scale=f'scale={pw}:{ph}:flags=lanczos'
  if name=='mobile':
   primary_scale=f"scale=w=-2:h='780-180*{move}':eval=frame:flags=lanczos"
   px=f'{w}*({sx}+({ex}-{sx})*{move})-overlay_w/2'
   primary_y=f'{h}*({cy}+.14*{move})-overlay_h/2'
  else:primary_y=py
  filters=f"[0:v]{primary_scale}[p];[1:v]scale={pw}:{ph}:flags=lanczos[g];[2:v][g]overlay=x={gpx}:y={py}:format=rgb:shortest=1[b];[b][p]overlay=x={px}:y='{primary_y}':format=rgb:shortest=1,scale={w}:{h}:out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"
  # Escape commas in expressions to keep each overlay coordinate a single option.
  filters=filters.replace('clip((t-', 'clip((t-')
  filters=filters.replace('x='+gpx,"x='"+gpx+"'").replace('x='+px,"x='"+px+"'")
  run(['-framerate','30','-i',str(seq/'%03d.png'),'-loop','1','-framerate','30','-i',str(orbit/'graphite.png'),'-f','lavfi','-i',f'color=c=0xeff0f2:s={w}x{h}:r=30,format=rgba','-filter_complex',filters,'-map','[v]','-frames:v','240','-c:v','libx264','-preset','slow','-crf','20','-g','1','-bf','0','-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-an',str(base/'assets'/f'{name}.mp4')])
  run(['-i',str(base/'assets'/f'{name}.mp4'),'-frames:v','1','-c:v','libwebp','-quality','92',str(base/'assets'/f'{name}-poster.webp')])
  print(name,(base/'assets'/f'{name}.mp4').stat().st_size,flush=True)
