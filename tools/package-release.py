"""Reproducible, offline package assembly. No deployment, downloads or signing."""
from pathlib import Path
import hashlib,json,os,shutil,sys,tempfile,zipfile
R=Path(__file__).resolve().parents[1]
D=Path(os.environ.get('ROOFSTEP_DELIVERY_DIR',R/'delivery')).resolve();D.mkdir(parents=True,exist_ok=True)
B=Path(os.environ.get('ROOFSTEP_BUILD_DIR',R/'build')).resolve()
what=sys.argv[1] if len(sys.argv)>1 else 'all'
if what not in ('all','games','qa','marketing','source','gd'):raise SystemExit('all|games|qa|marketing|source|gd')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pairs(base):
 return [(p,p.relative_to(base).as_posix()) for p in base.rglob('*') if p.is_file() and not p.is_symlink() and not any(k in {'__pycache__','node_modules','.git','.DS_Store','.capture-frames'} for k in p.parts)]
def pack(name,files):
 entries=dict((arc,p) for p,arc in files)
 assert len(files)==len(entries)>0,(name,'empty or duplicate')
 with zipfile.ZipFile(D/name,'w') as z:
  for arc,p in sorted(entries.items()):
   arc=arc.replace('\\','/');assert not arc.startswith('/') and '..' not in arc.split('/'),arc
   zi=zipfile.ZipInfo(arc,(2026,1,1,0,0,0));zi.external_attr=0o644<<16
   z.writestr(zi,p.read_bytes(),zipfile.ZIP_DEFLATED,8)
 with zipfile.ZipFile(D/name) as z, tempfile.TemporaryDirectory() as tmp:
  assert z.testzip() is None and set(z.namelist())==set(entries)
  z.extractall(tmp)
  for arc,p in entries.items(): assert digest(Path(tmp)/arc)==digest(p)
 print(name,(D/name).stat().st_size,len(entries),'entries, extracted/verified')
def at_root(files):
 return [(R/n,n) for n in files if (R/n).is_file()]
def game(dir,name):
 m=json.loads((B/'manifest.json').read_text())[dir];root=B/dir
 items=[(root/f['name'],f['name']) for f in m['files']]
 assert sorted(x[1] for x in items)==sorted(p.name for p in root.iterdir()) and 'index.html' in dict((a,p) for p,a in items)
 for (p,n),f in zip(items,m['files']):assert p.stat().st_size==f['bytes'] and digest(p)==f['sha256']
 pack(name,items)
if what in ('games','all'):
 shutil.copyfile(B/'standalone/Roofstep.html',D/'Roofstep.html')
 for target,tag in [('web','Web'),('poki','Poki'),('crazygames-basic','CrazyGames-Basic'),('crazygames-full','CrazyGames-Full'),('itch','Itch'),('gamedistribution-test-only','GameDistribution-TEST-ONLY')]:game(target,'Roofstep-'+tag+'.zip')
if what=='gd':game('gamedistribution','Roofstep-GameDistribution.zip')
base_docs=['README.md','CHANGELOG.md','QA-Report.md','TODO.md','PORTAL-CHECKLIST.md','PORTAL-CHECKLIST.csv','package.json','package-lock.json','index.html','build/manifest.json']
if what in ('source','all'):
 data=at_root(base_docs)
 for sub in ['src','tools','config','tests','art','assets','public','docs','.github','baseline']:
  data += [(p,sub+'/'+arc) for p,arc in pairs(R/sub) if not arc.endswith(('.zip','.mp4'))]
 for p,arc in pairs(R/'marketing'):
  if p.suffix.lower() in {'.svg','.md','.txt','.json','.py','.mjs'} or arc.startswith('art/') and p.suffix.lower() in {'.png','.jpg','.jpeg','.webp'}:data.append((p,'marketing/'+arc))
 pack('Roofstep-Source.zip',data)
if what in ('marketing','all'):
 files=[(p,a) for p,a in pairs(R/'marketing') if not any(k.startswith('.') for k in a.split('/'))];pack('Roofstep-Marketing.zip',files)
if what in ('qa','all'):
 rows=at_root(base_docs[:6]+['build/manifest.json'])
 for sub in ['evidence','docs']:
  rows += [(p,sub+'/'+a) for p,a in pairs(R/sub) if not a.endswith(('.zip','.mp4','.html')) or sub=='evidence' and a.startswith('playtest/') and a.endswith('.html')]
 # The QA archive cannot contain its own checksum. An external manifest covers it.
 checksum=R/'evidence'/'SHA256-DELIVERABLES.txt'
 checksum.parent.mkdir(exist_ok=True);checksum.write_text(''.join(f'{digest(p)}  {p.name}  ({p.stat().st_size} bytes)\n' for p in sorted(D.iterdir()) if p.is_file() and (p.suffix=='.zip' or p.name=='Roofstep.html') and p.name!='Roofstep-QA.zip'))
 rows=[pair for pair in rows if pair[0]!=checksum]+[(checksum,'evidence/'+checksum.name)]
 pack('Roofstep-QA.zip',rows)
(D/'SHA256SUMS.txt').write_text(''.join(f'{digest(p)}  {p.name}\n' for p in sorted(D.iterdir()) if p.is_file() and (p.suffix=='.zip' or p.name=='Roofstep.html')))
