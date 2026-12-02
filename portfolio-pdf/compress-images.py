from pathlib import Path
import re,subprocess,concurrent.futures
ROOT=Path(__file__).resolve().parent.parent
folder=ROOT/'portfolio-pdf'; out=folder/'assets/email';out.mkdir(exist_ok=True)
html=(folder/'portfolio.html').read_text(); sources=list(dict.fromkeys(re.findall(r'src="([^"]+)"',html)))
def convert(item):
 i,src=item
 source=ROOT/src.lstrip('/') if src.startswith('/') else folder/src
 ext='.png' if source.suffix=='.png' and 'title' in source.name else '.jpg'
 target=out/(str(i).zfill(3)+ext)
 args=['ffmpeg','-v','error','-y','-i',str(source),'-vf',"scale='min(1800,iw)':-1",'-frames:v','1','-threads','1']
 if ext=='.jpg':args+=['-q:v','4','-pix_fmt','yuvj420p']
 subprocess.run(args+[str(target)],check=True)
 return src,'assets/email/'+target.name
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 for src,target in pool.map(convert,enumerate(sources)):
  html=html.replace('src="'+src+'"','src="'+target+'"')
(folder/'portfolio-email.html').write_text(html)
print('Prepared',len(sources),'email images')
