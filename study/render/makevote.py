import sys, csv, json, hashlib, math
from pathlib import Path
import numpy as np, trimesh as tr
from PIL import Image,ImageDraw
from nurb import raster
import display as ex, rapidlist as new, levels
from paths import research as root, study as dest, scratch as staging
out=dest/'public/models'
sys.path.insert(0, str(dest))
from export import write_view
raw = staging / 'raw'
raw.mkdir(parents=True,exist_ok=True)
spec={
 'drawer':('Screwdriver tray','Keep six screwdrivers in a drawer so you can lift any one out.'),
 'phone':('Phone stand','Read a recipe while your phone charges, upright or sideways.'),
 'cards':('Card case','Take 80 sleeved cards and three dice on a trip without spilling them.'),
 'cables':('Cable holder','Keep three charging cables within reach on the edge of a desk.'),
 'sign':('Desk sign','Switch between “Available” and “Busy” on your desk.'),
 'postcard':('Postcard stand','Show off a postcard on a narrow shelf without covering the picture.'),
 'vase':('Bud vase','Give three dried flowers a sculptural vase for a sunny windowsill.'),
 'soap':('Soap dish','Let a bar of soap dry and drain the water into the sink.'),
 'pencils':('Pencil cup','Turn a pencil cup into a friendly creature for your desk.'),
 'bookend':('Bookend','Keep books upright with a bookend inspired by architecture.'),
 'ring':('Ring holder','Hang rings on a tiny plant with a dish for two stud earrings.'),
 'scoop':('Garden scoop','Scoop potting mix into small pots while wearing gardening gloves.')}
labels={'sign':['Available','Busy'],'phone':['Stand only','With phone'],'postcard':['Stand only','With card'],'cards':['Open case','Closed case'],'cables':['From above','From below']}
orient={'drawer':[[.34,-1,.96],[-.45,-1,.52]],'sign':[[.32,-1,.24],[-.25,-1,.26]],'cards':[[.54,-1,1.16],[.54,-1,.84]],'cables':[[.52,-1,.66],[.5,-1,-.6]],'postcard':[[-.85,-1,.53],[.75,-1,.32]],'phone':[[-.82,-1,.52],[.55,-1,.38]],'vase':[[.48,-1,.28],[-.82,1,.72]],'soap':[[.51,-1,.84],[-.62,-1,1.6]],'pencils':[[.34,-1,.32],[-.78,-1,.8]],'bookend':[[.6,-1,.43],[-.68,1,.62]],'ring':[[.42,-1,.46],[-.67,1,.83]],'scoop':[[.48,-1,1.37],[-.46,-1,.52]]}
def paint(m,r=None):
 meshes=[m] if r is None else [m,r]
 mesh=tr.util.concatenate(meshes)
 mesh.metadata['paint']=np.vstack([np.tile(rgb,(len(p.faces),1)) for p,rgb in zip(meshes,[(242,119,60),(95,132,148)])])
 return mesh
def assemble(n,slot):
 p=new.directory(n)
 f,=[f for f in p.glob('*.info.json') if json.loads(f.read_text())['status']=='sliced' ]
 if json.loads(f.read_text())['pieces']>1:
  # An enclosed void is a separate inward-facing shell, not an extra printed piece.
  mesh=tr.load_mesh(p/(f.name[:-10]+'.stl'))
  assert sum(body.volume>0 for body in mesh.split(only_watertight=False))==1
 m,r=raster._split((p/(f.name[:-10]+'.glb')).read_bytes())
 if n==31 and slot==1:
  m,r=raster._split((p/'landscape.glb').read_bytes())
  card,=[obj for obj in r.split(only_watertight=False,repair=False) if abs(obj.volume-.4*148*105)<2]
  return paint(m,card)
 return paint(m)
def render(job,ids,slot):
 view=np.array(orient[job][slot],dtype=float)
 view/=np.linalg.norm(view)
 x=np.cross([0.,0.,1.],view);x/=np.linalg.norm(x)
 axes=np.vstack([x,np.cross(view,x)]).T
 def colors(normals,paint=None):
  cam=normals@np.column_stack((axes,view))
  key=cam@[-.54,.685,.49]
  rim=np.maximum(cam@[.69,.71,.14],0)**6
  specular=np.maximum(cam@[-.31,.4,.863],0)**24
  light=.63+.12*key+.36*np.maximum(key,0)+.09*normals[:,2]
  base=np.where((paint[:,0]==242)[:,None],[255,91,48],[98,146,178]) if paint is not None else np.array([255,91,48])
  result=base*light[:,None]+(24*rim+29*specular+12*np.maximum(key,0))[:,None]
  return np.clip(result,0,255).astype(np.uint8)
 raster._colors=colors
 raster.EDGE=(86,41,34)
 def model(kind,n):
  if kind=='D':
   p=root/'private'/n
   h=json.loads((p/'manifest.json').read_text())['file']
   f,=[f for f in p.glob('*.stl') if hashlib.sha256(f.read_bytes()).hexdigest()==h]
   return paint(tr.load_mesh(f))
  if kind=='E':
   return ex.tile(n,{'phone':[2,0],'postcard':[2,1],'cards':[1,0]}.get(job,[0,1])[slot])
  if kind in levels.folders:
   p=levels.directory(kind,n)
   if kind in levels.multipart:
    import gauntlet
    return gauntlet.tile(p,slot,paint)
   info,=[json.loads(f.read_text()) for f in p.glob('*.info.json')]
   assert info['status']=='sliced' and info['closed']
   m,r=raster._split((p/(info['name']+'.glb')).read_bytes())
   if n in flip_handles:m.apply_transform(tr.transformations.rotation_matrix(np.pi,[0,0,1]))
   return paint(m)
  return assemble(n,slot)
 meshes={uid:model(kind,n) for uid,(kind,n) in ids.items()}
 def rect(m):
  p=m.vertices@axes
  return (p.max(0)+p.min(0))/2,np.ptp(p,axis=0)
 span=np.max([rect(m)[1] for m in meshes.values()],axis=0)
 for uid,m in meshes.items():
  write_view(raw/f'{uid}-{slot}.raw',m,view,span,raster.PAD)
  center=rect(m)[0]
  frame=(center+np.array([[-.5,-.5],[.5,.5]])*span)@axes.T
  # Preserve coverage from the supersampled silhouette on both desktop themes.
  rgba=raster._frame(m,None,None,840,730,view,shadow=None,bounds=frame)
  Image.fromarray(rgba).save(out/f'{uid}-{slot}.webp',lossless=True,method=4)
def build(job):
 title,prompt=spec[job]
 designs={}
 retired={}
 ids={}
 def add(row,kind,n):
  uid=hashlib.sha256(('A/B-v1'+row['design']).encode()).hexdigest()[:14]
  ids[uid]=(kind,n)
  model={'codex':'gpt'}.get(row['agent'],row['agent'])
  level=row['effort'] if kind in levels.folders else 'medium'
  # Opus 5.5 and Sonnet 5.5 gave way to 5.6. Their old votes still need these designs.
  (retired if model in ('claude','opus') else designs).setdefault(f'{model}:{level}',[]).append(uid)
 if job=='drawer':
  for row in csv.DictReader((root/'private/key.csv').open()):
   if row['status']=='eligible':add(row,'D',row['design'])
 for n,row in enumerate(ex.rows,1):
  if row['brief']==job and ex.designs[n]['status']=='test':add(row,'E',n)
 for n,row in enumerate(new.rows,1):
  if row['brief']!=job:continue
  if n in reviewed:add(row,'R',n)
 for k,row in levels.approved():
  if row['brief']==job:add(row,k,row['design'])
 cats=dict(title=title,prompt=prompt,views=labels.get(job,['First view','Other view']),designs=designs,retired=retired)
 (staging/(job+'.json')).write_text(json.dumps([cats,ids],indent=2))
 if not ids:return
 for slot in [0,1]:render(job,ids,slot)
 sheet=Image.new('RGB',(4*202,math.ceil(len(ids)/2)*178),'white')
 for i,(uid,(kind,n)) in enumerate(ids.items()):
  for slot in [0,1]:
   x=(2*(i%2)+slot)*202;y=i//2*178
   tile=Image.open(out/f'{uid}-{slot}.webp').resize((199,173))
   sheet.paste(tile,(x,y),tile)
   if not slot:ImageDraw.Draw(sheet).text((x+1,y+1),kind+str(n)[:3],fill='black')
 sheet.save(staging/(job+'-sheet.png'))
 print(job,list(ids.values()),flush=True)
flip_handles={'cfb0daa002ee','daac6aa0b58d','75736e7413bf','e4efe6f9a7ab','bcfd8f5941c0','47ac65c65a99','5210e957e9be','00d9365840c6','de728bc9fa00'}  # Present every scoop with the grip on the right.
reviewed={1,5,6,7,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31}
if __name__=='__main__':
 jobs=sys.argv[1:] or spec.keys()
 if 'publish' in jobs:
  cat={};lookup={}
  for job in spec:
   cat[job],ids=json.loads((staging/(job+'.json')).read_text())
   lookup.update(ids)
  assert len({i for i in cat if 'grok:medium' in cat[i]['designs']})>=6
  for i in lookup:
   for v in range(2):assert (out/f'{i}-{v}.webp').stat().st_size>900
  (dest/'catalog.mjs').write_text('export default '+json.dumps(cat,ensure_ascii=False,indent=2)+'\n')
  (dest/'sources.json').write_text(json.dumps(lookup,indent=2)+'\n')
 else:
  for j in jobs:build(j)
