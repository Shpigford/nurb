import json,csv,hashlib
from pathlib import Path
from itertools import combinations
import levels
from PIL import Image
from paths import research as root, study as v
lookup=json.loads((v/'sources.json').read_text())
catalog=json.loads((v/'catalog.mjs').read_text().removeprefix('export default '))
private=list(csv.DictReader((root/'private/key.csv').open()))
first=list(csv.DictReader((root/'expansion/private/key.csv').open()))
second=list(csv.DictReader((root/'rapid/private/key.csv').open()))
approved={(k,r['design']):r for k,r in levels.approved()}
checked={(kind,r['design']) for kind in levels.folders for r in csv.DictReader((root/'levels/private'/('runs-'+kind+'.csv')).open()) if r['status']=='eligible'}
assert set(approved)<=checked
assert set(approved)=={tuple(x) for x in lookup.values() if x[0] in levels.folders}
count=0
for job,data in catalog.items():
 d=data['designs']
 for variant,pool in [*d.items(),*data['retired'].items()]:
  agent,level=variant.split(":")
  for uid in pool:
   kind,n=lookup[uid]
   if kind in levels.folders:
    source=approved[kind,n]
    assert source['brief']==job and source['effort']==level
   elif kind=='D':
    source=next(x for x in private if x['design']==n)
    assert source['status']=='eligible' and job=='drawer'
   else:
    source={'E':first,'R':second}[kind][n-1]
    assert job==source['brief']
   assert kind in levels.folders or level=="medium"
   assert hashlib.sha256(('A/B-v1'+source['design']).encode()).hexdigest()[:14]==uid
   assert agent=={'codex':'gpt'}.get(source['agent'],source['agent'])
   for side in range(2):
    f=v/'public/models'/f'{uid}-{side}.webp'
    assert (v/'public/rotation'/f'{uid}-{side}.bin').is_file()
    im=Image.open(f)
    assert im.size==(840,730) and im.format=='WEBP' and not im.getexif()
    assert not {'exif','xmp','icc_profile'} & im.info.keys()
    im.load()
    assert im.mode=='RGBA' and im.getchannel('A').getextrema()==(0,255)
    assert any(im.getchannel('A').histogram()[1:255]), 'Missing antialiased edges'
 count += sum(len(a)*len(b) for a,b in combinations(d.values(),2))
 print(job, {k:len(b) for k,b in d.items()})
print('Designs',len(lookup),'distinct matchups',count)
assert len(lookup)==sum(len(pool) for j in catalog.values() for pool in [*j['designs'].values(),*j['retired'].values()])
assert not {k.split(':')[0] for j in catalog.values() for k in j['designs']}&{'claude','opus'}
allowed={'.js','.mjs','.css','.html','.webp','.png','.ttf','.svg','.txt'}
for p in (v/'public').rglob('*'):
 if p.is_file():assert p.name=='_headers' or p.suffix in allowed or (p.parent==v/'public/rotation' and p.suffix=='.bin')
