"""Check complete sets of exported pieces and display the submitted design in use."""
from pathlib import Path
import json, hashlib
import numpy as np
import trimesh as tr

from paths import research
root=research/'gauntlet'
def read(f):return json.loads(f.read_text())
def inspect(p,entry,infos):
 if not infos:return dict(entry,status='missing',reason='No saved design')
 if (p/'reason.txt').exists():return dict(entry,status='held',reason=(p/'reason.txt').read_text().strip())
 if not (p/'views.json').exists():return dict(entry,status='inspect',reason='Review views and print set')
 views=read(p/'views.json')
 for name in views['prints']:
  data=next(d for d in infos if d['name']==name)
  if data['status']!='sliced':return dict(entry,status='held',reason=data.get('error','no slice')[:110])
  mesh=p/(name+'.stl')
  assert data['closed'] and hashlib.sha256(mesh.read_bytes()).hexdigest()==data['stl']
  raw=tr.load_mesh(mesh,process=False)
  vertices,idx=np.unique(raw.vertices,axis=0,return_inverse=True)
  solid=tr.Trimesh(vertices,idx.reshape(-1,3),process=False)
  if not solid.is_volume or not solid.area_faces.all():return dict(entry,status='held',reason='Invalid exported mesh: '+name)
  assert (solid.extents<=[220.001,220.001,250.001]).all() and data['seconds']>0
 assert views['prints'] and len(views['views'])==2
 for v in views['views']:assert (p/(v['mesh']+'.glb')).is_file()
 used=[next(d for d in infos if d['name']==n) for n in views['prints']]
 entry.update(grams=round(sum(d['grams'] for d in used),2),minutes=round(sum(d['seconds'] for d in used)/60),support=any(d['support'] for d in used))
 return dict(entry,status='eligible')
def rotate(mesh,turns):
 for turn in turns.replace(',', ' ').split():
  mesh.apply_transform(tr.transformations.rotation_matrix(np.deg2rad(float(turn[1:])),np.eye(3)['xyz'.index(turn[0])]))
def tile(p,slot,paint):
 from nurb import raster
 v=read(p/'views.json')['views'][slot]
 mesh,ref=raster._split((p/(v['mesh']+'.glb')).read_bytes())
 # Assemble separate exports only from their submitted axes and positions.
 if 'attach' in v:
  parts=[mesh]
  for name,offset,turns,hinge in v['attach']:
   part,_=raster._split((p/(name+'.glb')).read_bytes())
   part.apply_translation(offset)
   rotate(part,turns)
   parts.append(part.apply_translation(hinge))
  mesh=tr.util.concatenate(parts)
 if 'guide' in v:
  # A guide view can include its props as solids. Match the unmodified
  # printable body and tint all remaining guide solids as references.
  printed,_=raster._split((p/(v['guide']+'.glb')).read_bytes())
  pieces=mesh.split(only_watertight=False,repair=False)
  props=[body for body in pieces if not np.allclose(body.bounds,printed.bounds,atol=.01)]
  assert len(props)==len(pieces)-1
  mesh,ref=printed,tr.util.concatenate(props)
 if 'from' in v:_,ref=raster._split((p/(v['from']+'.glb')).read_bytes())
 if 'refTurn' in v:rotate(ref,v['refTurn'])
 if not v.get('ref'):ref=None
 elif v['ref']=='card' and ref is not None:
  cards=[obj for obj in ref.split(only_watertight=False,repair=False) if abs(abs(obj.volume)-.4*148*105)<5]
  if len(cards)==1:ref=cards[0]
 if 'refs' in v:
  pieces=ref.split(only_watertight=False,repair=False)
  ref=tr.util.concatenate([pieces[k] for k in v['refs']])
 if 'placement' in v:
  # Only for reference items whose exact poses are given with the design.
  items=[ref] if ref is not None else []
  for box,turns,center in v['placement']:
   item=tr.creation.box(box) if len(box)==3 else tr.creation.cylinder(radius=box[0]/2,height=box[1])
   rotate(item,turns)
   items.append(item.apply_translation(center))
  ref=tr.util.concatenate(items)
 if v.get('ref'):assert ref is not None, p.name
 m=paint(mesh,ref)
 rotate(m,v.get('turn',''))
 return m
