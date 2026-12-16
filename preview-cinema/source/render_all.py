"""Render moving poses only; reuse identical held frames without recomputation."""
import subprocess,os,shutil
from pathlib import Path
base=Path(__file__).resolve().parent
binary='/Applications/Blender.app/Contents/MacOS/Blender'
for mode in ['desktop','mobile']:
 env={**os.environ,'CINEMA_LAYOUT':mode}
 subprocess.run([binary,'-b','--python',str(base/'scene.py'),'--',*[str(i) for i in [1,*range(23,287)]]],env=env,check=True)
 out=Path('/tmp/meridiam-cinema')/mode
 for i in range(2,23):shutil.copyfile(out/'0001.png',out/f'{i:04}.png')
 for i in range(287,361):shutil.copyfile(out/'0286.png',out/f'{i:04}.png')
