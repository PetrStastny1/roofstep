from pathlib import Path
import subprocess,json,io
from fractions import Fraction
from PIL import Image,ImageDraw,ImageChops,ImageStat
fs=sorted(Path('marketing').rglob('*.mp4'));rows=[];contact=Image.new('RGB',(800,len(fs)*180),'#334641')
for j,f in enumerate(fs):
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(f)]));dur=float(info['format']['duration']);streams=info['streams'];v=streams[0]
 row={'path':str(f),'size':f.stat().st_size,'width':v['width'],'height':v['height'],'rate':v['r_frame_rate'],'duration':dur,'codec':v['codec_name'],'audioStreams':sum(s['codec_type']=='audio' for s in streams),'frames':v.get('nb_frames')};assert row['audioStreams']==0;rows.append(row)
 for i,t in enumerate([0,dur*.5,dur-.12]):
  raw=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-ss',str(t),'-i',str(f),'-frames:v','1','-vf','scale=248:145:force_original_aspect_ratio=decrease','-f','image2pipe','-c:v','png','-threads','1','-']);im=Image.open(io.BytesIO(raw)).convert('RGB')
  if i==0 and 'crazygames' in f.parts:
   img=Image.open(f.parent/('cover-landscape.jpg' if v['width']>v['height'] else 'cover-portrait.jpg')).convert('RGB').resize(im.size)
   row['coverFirstFrameMeanRGBAbsoluteError']=round(sum(ImageStat.Stat(ImageChops.difference(img,im)).mean)/3,3)
  xx=i*265+(265-im.width)//2;yy=j*180+(160-im.height)//2;contact.paste(im,(xx,yy));ImageDraw.Draw(contact).text((i*265+3,j*180+160),f'{f.stem} {t:.2f} s',fill='white')
Path('evidence/qa').mkdir(exist_ok=True,parents=True);contact.save('evidence/qa/video-start-middle-end.jpg',quality=86);Path('evidence/qa/video-probe.json').write_text(json.dumps(rows,indent=2));print(rows);assert all(r.get('coverFirstFrameMeanRGBAbsoluteError',0)<13 for r in rows),'Mismatch between illustrated cover and first decoded frame'
assert len(rows)==3 and all(r['size']<100_000_000 for r in rows)
for r in rows:
 if 'poki' in r['path']:assert r['width']==r['height']>=1080 and 4<=r['duration']<=6 and Fraction(r['rate'])>=50
 else:assert 15<=r['duration']<=20 and r['size']<=50_000_000

