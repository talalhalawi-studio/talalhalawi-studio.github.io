from pathlib import Path
import re,subprocess
ROOT=Path(__file__).resolve().parent.parent
for name,src in [('the-pale','the-pale/title-cover.png'),('hidden-infrastructure','hidden-infrastructure/decay-title-cover.png'),('buddha-animation','buddha/title-cover.png'),('synthbody-exe','synthbody/title-cover.png')]:
 source=ROOT/'public/media'/src
 log=subprocess.run(['ffmpeg','-hide_banner','-loop','1','-i',str(source),'-vf','cropdetect=limit=0.04:round=2:reset=0','-frames:v','3','-f','null','-'],capture_output=True,text=True,check=True).stderr
 crop=re.findall(r'crop=(\d+:\d+:\d+:\d+)',log)[-1]
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-vf','crop='+crop,'-frames:v','1','-threads','1',str(ROOT/'portfolio-pdf/assets'/f'title-{name}.png')],check=True)
 print(name,crop)
