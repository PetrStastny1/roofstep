/** Read-only independent delivery verifier. Run after preparing all 8 deliverables.
 * Requires Node + Python 3 standard library only. Does not publish or unzip to disk.
 */
import {execFileSync} from 'node:child_process';
const script=String.raw`
import os,sys,zipfile,hashlib,json,pathlib,tempfile,subprocess
D=pathlib.Path(sys.argv[1]); BASE=pathlib.Path.cwd()
names=['Roofstep.html','Roofstep-Source.zip','Roofstep-Poki.zip','Roofstep-CrazyGames.zip','Roofstep-Marketing.zip','README.md','QA-Report.md','TODO.md']
for name in names:
 f=D/name;assert f.is_file() and f.stat().st_size>0,name
digest=lambda b:hashlib.sha256(b).hexdigest()
manifest=json.loads((BASE/'build/manifest.json').read_text())
assert digest((D/names[0]).read_bytes())==manifest['standalone']['files'][0]['sha256'],'offline HTML differs from verified build'
for name in names[1:5]:
 with zipfile.ZipFile(D/name) as z:
  assert z.testzip() is None,name+' CRC'
  files=[n for n in z.namelist() if not n.endswith('/')]
  assert len(files)==len(set(files)),name+' duplicate entries'
  for n in files:
   p=pathlib.PurePosixPath(n)
   assert not p.is_absolute() and '..' not in p.parts and '\\' not in n and '.git' not in p.parts and 'node_modules' not in p.parts and '.env' not in p.parts,(name,n)
   assert ((z.getinfo(n).external_attr>>16)&0o170000)!=0o120000,'symlink'
  if name in ['Roofstep-Poki.zip','Roofstep-CrazyGames.zip']:
   target='poki' if 'Poki' in name else 'crazygames';exp={a['name']:a for a in manifest[target]['files']};assert set(files)==set(exp),(name,files,exp)
   for n in files:assert digest(z.read(n))==exp[n]['sha256'],(name,n)
   assert 'index.html' in files
  if 'Source' in name:
   for end in ['src/engine.mjs','src/levels.mjs','src/app.mjs','src/render.mjs','src/ui.mjs','src/audio.mjs','src/platform.mjs','src/style.css','index.html','tools/build.mjs','package.json','tests/qa-rules.mjs']:
    assert any(n==end or n.endswith('/'+end) for n in files),(name,end)
   # Rebuild from the delivered source, not the existing developer checkout.
   # All members above were checked before extraction; no SDK/network calls.
   with tempfile.TemporaryDirectory(prefix='roofstep-source-check-') as td:
    z.extractall(td); src=next(pathlib.Path(td).rglob('src/engine.mjs')).parent.parent
    for cmd in [['node','tools/build.mjs'],['node','tools/verify-build.mjs']]:
     subprocess.run(cmd,cwd=src,check=True,stdout=subprocess.DEVNULL)
    got=json.loads((src/'build/manifest.json').read_text())
    for plat in ['standalone','poki','crazygames']:
     a={v['name']:v['sha256'] for v in got[plat]['files']}; b={v['name']:v['sha256'] for v in manifest[plat]['files']};assert a==b,('rebuilt source mismatch',plat)
    print('Archived source rebuilt all three targets byte-identically.')
  if 'Marketing' in name:
   imgs=[n for n in files if 'screenshot' in n.lower() and n.lower().endswith(('.png','.jpg','.webp'))]
   assert len(imgs)>=5,(name,'too few screenshots')
   assert any('logo' in n.lower() for n in files) and any('icon' in n.lower() for n in files) and any('thumbnail' in n.lower() for n in files),name
   print(name,'screenshots=',len(imgs),'videos=',sum(n.lower().endswith(('.mp4','.webm','.mov')) for n in files))
  print(name,'PASS;',len(files),'files, ZIP CRC verified')
for name in names:
 f=D/name;print(name,f.stat().st_size,digest(f.read_bytes()))
`;
execFileSync('python3',['-c',script,process.argv[2]||'delivery'],{stdio:'inherit'});
