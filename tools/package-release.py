"""Package the local release candidate; no network, publishing or upload."""
from pathlib import Path
import hashlib, json, shutil, zipfile
ROOT=Path(__file__).resolve().parents[1]; D=ROOT/'delivery'; D.mkdir(exist_ok=True)
def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def pack(name, pairs):
 dest=D/name
 with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
  for file,arc in sorted(pairs,key=lambda q:q[1]):
   if not file.is_file():raise ValueError(f'not a file: {file}')
   info=zipfile.ZipInfo(arc.replace('\\','/'),(2026,12,26,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
   z.writestr(info,file.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)
 with zipfile.ZipFile(dest) as z:
  if z.testzip() is not None:raise ValueError('Corrupt archive: '+name)
  if len(z.namelist())!=len(set(z.namelist())):raise ValueError('Duplicate files in '+name)
  if any(n.startswith('/') or '..' in Path(n).parts for n in z.namelist()):raise ValueError('Invalid entry path')
 return dest
for filename,rel in [('Roofstep.html','build/standalone/Roofstep.html'),('README.md','README.md'),('QA-Report.md','docs/QA-Report.md'),('TODO.md','TODO.md')]:
 src=ROOT/rel;assert src.is_file(),f'Missing {rel}';shutil.copyfile(src,D/filename)
for target,filename in [('poki','Roofstep-Poki.zip'),('crazygames','Roofstep-CrazyGames.zip')]:
 folder=ROOT/'build'/target;required={'index.html','game.js','style.css','sdk-init.js'}
 contents=[(p,p.relative_to(folder).as_posix()) for p in folder.rglob('*') if p.is_file()]
 assert required <= set(n for _,n in contents),f'{target}: missing inputs';pack(filename,contents)
source=[]
for base in ['src','tools','docs','tests','public']:
 for p in (ROOT/base).rglob('*'):
  if not p.is_file() or p.name=='CONTRACT.md' or 'screenshots' in p.parts or '.capture-frames' in p.parts or 'node_modules' in p.parts:continue
  if p.suffix.lower() not in {'.mjs','.js','.cjs','.ts','.json','.html','.css','.md','.svg','.png','.py','.txt','.sh','.webp','.woff2','.ogg','.mp3'}:continue
  source.append((p,p.relative_to(ROOT).as_posix()))
for p in [ROOT/'index.html',ROOT/'package.json',ROOT/'README.md',ROOT/'TODO.md',ROOT/'build/manifest.json']:
 if p.is_file():source.append((p,p.relative_to(ROOT).as_posix()))
# Root-level QA report plus original marketing source vectors.
source.append((ROOT/'docs/QA-Report.md','QA-Report.md'))
for n in ['Roofstep-Logo.svg','Roofstep-Icon.svg','STORE-COPY.md']:
 p=ROOT/'marketing'/n
 if p.exists():source.append((p,'marketing/'+n))
pack('Roofstep-Source.zip',source)
marketing=[]
for p in (ROOT/'marketing').rglob('*'):
 if p.is_file() and not any(part.startswith('.') for part in p.relative_to(ROOT/'marketing').parts) and 'qa' not in p.relative_to(ROOT/'marketing').parts:
  if p.suffix.lower() in {'.png','.jpg','.jpeg','.svg','.webp','.mp4','.md','.json','.txt'}:marketing.append((p,p.relative_to(ROOT/'marketing').as_posix()))
assert sum(n.startswith('screenshots/') and n.endswith('.png') for _,n in marketing)>=5,'Minimum screenshots missing'
pack('Roofstep-Marketing.zip',marketing)
expected=['Roofstep.html','Roofstep-Source.zip','Roofstep-Poki.zip','Roofstep-CrazyGames.zip','Roofstep-Marketing.zip','README.md','QA-Report.md','TODO.md']
manifest={n:{'bytes':(D/n).stat().st_size,'sha256':sha(D/n)} for n in expected}
for n,meta in manifest.items():
 assert meta['bytes']>0
 if n.endswith('.zip'):
  with zipfile.ZipFile(D/n) as z:meta['entries']=len(z.namelist());assert z.testzip() is None
(D/'SHA256SUMS.txt').write_text(''.join(f"{v['sha256']}  {k}\n" for k,v in manifest.items()))
print(json.dumps(manifest,indent=2))
