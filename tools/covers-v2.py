#!/usr/bin/env python3
"""Reproducible, offline press-art exports, no fonts or external services. Requires Pillow."""
from pathlib import Path
from PIL import Image,ImageOps
import io,json,hashlib
root=Path(__file__).resolve().parents[1];m=root/'marketing';A=m/'art/harbor-swing-source.png';B=m/'art/alpine-post-source.png';C=m/'art/harbor-vertical-source.png'
exports=[(A,'poki/thumbnail-A.jpg',(1080,1080),(.5,.5)),(B,'poki/thumbnail-B.jpg',(1080,1080),(.5,.5)),(A,'crazygames/cover-landscape.jpg',(1920,1080),(.5,.435)),(C,'crazygames/cover-portrait.jpg',(800,1200),(.5,.5)),(A,'crazygames/cover-square.jpg',(800,800),(.5,.5)),(A,'itch/cover.jpg',(630,500),(.5,.48))]
exports += [(A,'gamedistribution/thumbnail-512x512.jpg',(512,512),(.5,.5)),(A,'gamedistribution/thumbnail-512x384.jpg',(512,384),(.5,.45)),(A,'gamedistribution/thumbnail-200x120.jpg',(200,120),(.5,.43))]
rows=[]
for src,name,size,center in exports:
 p=m/name;p.parent.mkdir(parents=True,exist_ok=True)
 with Image.open(src) as im: out=ImageOps.fit(im.convert('RGB'),size,Image.Resampling.LANCZOS,centering=center);out.save(p,quality=92,optimize=True,progressive=True,subsampling=0)
 with Image.open(p) as im: im.verify()
 rows.append({'file':name,'source':src.name,'px':size,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(m/'art/cover-manifest.json').write_text(json.dumps(rows,indent=2)+'\n');print(*[str(r['file'])+' '+str(r['bytes']) for r in rows],sep='\n')
