"""Read-only local proof: press images + real-video streams, no rendering/public upload."""
from pathlib import Path
from fractions import Fraction
from PIL import Image
import json,subprocess
R=Path(__file__).resolve().parents[1];m=R/'marketing'
dims={'poki/thumbnail-A.jpg':(1080,1080),'poki/thumbnail-B.jpg':(1080,1080),'crazygames/cover-landscape.jpg':(1920,1080),'crazygames/cover-portrait.jpg':(800,1200),'crazygames/cover-square.jpg':(800,800),'itch/cover.jpg':(630,500),'gamedistribution/thumbnail-512x512.jpg':(512,512),'gamedistribution/thumbnail-512x384.jpg':(512,384),'gamedistribution/thumbnail-200x120.jpg':(200,120)}
media={'poki/gameplay-square.mp4':((1080,1080),4,6,50,100_000_000),'crazygames/gameplay-16x9.mp4':((1920,1080),15,20,1,50_000_000),'crazygames/gameplay-2x3.mp4':((1080,1620),15,20,1,50_000_000)}
rows=[]
for n,size in dims.items():
 if not (m/n).is_file():rows.append(dict(file=n,ok=False,reason='missing'));continue
 with Image.open(m/n) as img:
  img.load();rows.append(dict(file=n,ok=img.size==size,dim=img.size,bytes=(m/n).stat().st_size))
for n,(dim,t0,t1,fpsmin,bytesmax) in media.items():
 if not (m/n).is_file():rows.append(dict(file=n,ok=False,reason='missing'));continue
 z=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(m/n)]))
 streams=z.get('streams',[]);v=next(s for s in streams if s['codec_type']=='video');audio=any(s['codec_type']=='audio' for s in streams)
 size=(v['width'],v['height']);duration=float(z['format']['duration']);fps=float(Fraction(v['avg_frame_rate']));c=(m/n).stat().st_size
 ok=size==dim and t0<=duration<=t1+.01 and fps>=fpsmin and c<=bytesmax and not audio
 rows.append(dict(file=n,ok=ok,dim=size,duration=duration,fps=fps,bytes=c,audio=audio,codec=v['codec_name']))
if not all(r['ok'] for r in rows):print('INCOMPLETE', [r['file'] for r in rows if not r['ok']])
out={'method':'Pillow decoded original press images; ffprobe read actual media streams and silence/size/duration. Not a substitute for visual review. These are marketing-only assets, never included in the game runtime.','files':rows}
(R/'evidence/platform-press-media.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
print(f"{sum(r['ok'] for r in rows)}/{len(rows)} passed");raise SystemExit(0 if all(r['ok'] for r in rows) else 1)
