"""Keep the generation log and approval list separate from the public assets."""
from pathlib import Path
import json, csv, hashlib, sys
from collections import Counter
import numpy as np
import trimesh as tr

from paths import evidence, research as root
folders={'H':'thinking','L':'levels','C':'community','G':'gauntlet','N':'community56','M':'gauntlet56'}
# Batches that put the six original objects through the multipart review.
multipart=('G','M')
claude=('claude','opus','fable','opus56','sonnet56')
models=dict(claude='claude-sonnet-5-5',codex='gpt-6.3-astra',sol='gpt-6.2-sol',opus='claude-opus-5-5',fable='claude-fable-5-2',opus56='claude-opus-5-6',sonnet56='claude-sonnet-5-6',antigravity='gemini-4-neon',grok='grok-4.7')
def read(path): return json.loads(path.read_text()) if path.is_file() else {}
def directory(kind,code):return root/folders[kind]/'private'/code
def approved():
 for k,v in folders.items():
  rows=csv.DictReader((root/v/'private/key.csv').open())
  selected=(root/'levels'/('reviewed-'+k+'.txt')).read_text().split()
  for r in rows:
   if r['design'] in selected:yield k,r

def inspect_source(kind,row):
 code=row['design']
 model=row['agent']
 level=row['effort']
 p=directory(kind,code)
 base=(root if kind in ('G','M','N') else root/'rapid/private')/row['original']
 run=read(p/'submission.json')
 result=read(p/'result.json')
 applied=read(p/'applied.json')
 timing=read(p/'time.json').get('seconds')
 state='in progress'
 entry=dict(**row,kind=kind,status=state,model=models[model],settings='requested' if model in claude else 'selected',
            seconds=round(timing,1) if timing else '',stop='',grams='',minutes='',support='',width='',depth='',height='',
            cost_usd=result.get('total_cost_usd',''),reason='')
 if not run:return entry
 prior=read(base/'submission.json')
 assert run['request']==prior['request'] and run['context']==prior['context'].replace(prior['project'],run['project'])
 if model=='grok':
  chosen={opt['id'] for opt in applied['x.ai/sessionConfig']['options'] if opt.get('selected')}
  assert chosen=={models[model],level}
 elif model in claude:
  if kind in ('C','G','N','M'):
   if run['model']!=model or run['effort']!=level:
    return dict(entry,status='held',reason='request mismatch')
   if timing and read(p/'model.json').get('model')!=models[model]:
    return dict(entry,status='held',reason='no confirmed model')
   if timing:
    reported={event['message'].get('model') for event in map(json.loads,(p/'events.jsonl').open()) if event.get('type')=='assistant'}
    if reported!={models[model]}:return dict(entry,status='held',reason='check model log')

  if result and result.get('modelUsage'):assert models[model] in result['modelUsage']
 else:
  chosen={item['category']:item['currentValue'] for item in applied}
  assert (chosen['model'],chosen['thought_level'])==(models[model],level)
 if not timing or not (evidence/code/'verified').exists():return entry
 entry['stop']=result.get('stopReason') or result.get('subtype') or ('timeout' if timing>=(1499 if level=='xhigh' else 899) else 'interrupted')
 info=[read(f) for f in p.glob('*.info.json')]
 if kind in multipart:
  import gauntlet
  return gauntlet.inspect(p,entry,info)
 if len(info)!=1:return dict(entry,status='missing' if not info else 'inspect',reason=f'{len(info)} saved parts')
 data=info[0]
 if data['status']!='sliced':return dict(entry,status='held',reason=data.get('error','no slice')[:110])
 entry.update(grams=data['grams'],minutes=round(data['seconds']/60),support=data['support'])
 entry['width'],entry['depth'],entry['height']=data['size']
 mesh=p/(data['name']+'.stl')
 assert data['closed'] and hashlib.sha256(mesh.read_bytes()).hexdigest()==data['stl']
 # Check the exported triangles as supplied. Splitting a mesh can otherwise hide degenerate faces.
 raw=tr.load_mesh(mesh,process=False)
 v,idx=np.unique(raw.vertices,axis=0,return_inverse=True)
 m=tr.Trimesh(v,idx.reshape(-1,3),process=False)
 if not m.is_volume or not m.area_faces.all():return dict(entry,status='held',reason='mesh')
 if data['pieces']>1 and sum(body.volume>0 for body in m.split(only_watertight=False,repair=False))!=1:
  return dict(entry,status='held',reason='multiple objects')
 if kind in ('C','N') and (root/folders[kind]/'withheld.csv').exists():
  withheld=dict(csv.reader((root/folders[kind]/'withheld.csv').open()))
  if code in withheld:return dict(entry,status='held',reason=withheld[code])
 return dict(entry,status='eligible')
def audit(k):
 d=root/folders[k]/'private'
 rows=[inspect_source(k,r) for r in csv.DictReader((d/'key.csv').open())]
 print(k,Counter(x['status'] for x in rows))
 with (root/'levels/private'/('runs-'+k+'.csv')).open('w') as f:
  w=csv.DictWriter(f,fieldnames=rows[0])
  w.writeheader()
  w.writerows(rows)
 for x in rows:
  if x['status']=='eligible':print(x['design'],x['agent'],x['brief'],x['grams'],x['stop'])
  elif x['status']!='in progress':print('Out',x['design'],x['agent'],x['brief'],x['reason'])
 return rows
if __name__=='__main__':
 for k in sys.argv[1:] or folders:
  rows=audit(k)
  if k=='H':
   original={r['id'] for r in csv.DictReader((root/'thinking/private/runs.csv').open()) if r['slice']=='True' and r['effort']!='baseline'}
   assert original=={r['design'] for r in rows if r['status']=='eligible'}
   (root/'levels/reviewed-H.txt').write_text(''.join(r['design']+'\n' for r in rows if r['status']=='eligible'))
