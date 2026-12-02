from pathlib import Path
import subprocess, concurrent.futures
ROOT=Path(__file__).resolve().parent.parent
jobs=[('cover-pale','the-pale/cover-background-slow.mp4',4),('cover-infrastructure','hidden-infrastructure/cover-background-hq60.mp4',4),('cover-vessel','buddha/cover-background.mp4',3),('cover-synth','synthbody/cover-corridor-smooth60.mp4',3),('home','home/opening-high-quality.mp4',3),('pale-hero','the-pale/cover-background-slow.mp4',4),('install','the-pale/installation-panels-relaxed.mp4',4),('orbit','hidden-infrastructure/orbit.mp4',3),('surface','hidden-infrastructure/surface.mp4',4),('subsurface','hidden-infrastructure/subsurface.mp4',4),('intro','hidden-infrastructure/introduction.mp4',3),('intro-final','hidden-infrastructure/introduction.mp4',-0.12),('vessel-hero','buddha/title-loop-hq.mp4',2),('stillness','buddha/stillness-hq.mp4',2),('activation','buddha/study-04-hq.mp4',3),('destruction','buddha/study-01-hq.mp4',5),('descent','buddha/study-02-hq.mp4',3),('passage','buddha/study-03-hq.mp4',3),('threshold','buddha/passage-hq.mp4',3)]
for row in [1,2]:
 for moment,t in enumerate(([3,16,29] if row==1 else [2,8,16]),1):
  for kind in ['gameplay','system']:
   jobs.append((f'{kind}-{row}-{moment}',f'the-pale/interaction/{kind}-trio-0{row}.mp4',t))
def extract(j):
 name,path,t=j; out=ROOT/'portfolio-pdf/assets'/f'{name}.jpg'
 duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(ROOT/'public/media'/path)]))
 t=max(0,duration+t) if t<0 else min(t,max(0,duration*.65))
 subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(ROOT/'public/media'/path),'-frames:v','1','-q:v','2','-pix_fmt','yuvj420p','-threads','1',str(out)],check=True)
 return name
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 print('Extracted',len(list(pool.map(extract,jobs))),'source-resolution frames')
