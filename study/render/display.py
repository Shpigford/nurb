from catalog import *
import trimesh as tr
import numpy as np
from nurb import raster
from PIL import Image,ImageDraw
import sys
from paths import scratch
out=scratch/'renders'
out.mkdir(parents=True,exist_ok=True)
raster.PAD=.045
raster.EDGE=(64,59,52)
def tile(n,slot):
 d=designs[n]
 brief=rows[n-1]['brief']
 stem=d['second' if slot==1 else 'first']
 m,r=raster._split((directory(n)/(stem+'.glb')).read_bytes())
 if brief=='postcard' and r is not None:
  r,=[obj for obj in r.split(only_watertight=False,repair=False) if abs(obj.volume-.4*148*105)<2]
 parts=[m]
 if slot<2 and brief!='sign' and r is not None:parts.append(r)
 mesh=tr.util.concatenate(parts)
 for turn in d['rot2' if slot==1 else 'rot'].split():
  mesh.apply_transform(tr.transformations.rotation_matrix(np.deg2rad(float(turn[1:])),np.eye(3)['xyz'.index(turn[0])]))
 mesh.metadata['paint']=np.vstack([np.tile(rgb,(len(p.faces),1)) for p,rgb in zip(parts,[(242,119,60),(95,132,148)])])
 return mesh
def render(brief,slot,ns,width=740,height=540):
 view=np.array([.52,-1,.6])
 if brief=='sign':view=np.array([.18,-1,.24])
 if brief=='cards':view=np.array([.67,-1,.985])
 if brief=='cables' and slot==1:view=np.array([.55,-1,-.55])
 if slot==2:view=np.array([-.75,-1,.75])
 view/=np.linalg.norm(view)
 x=np.cross([0.,0.,1.],view);x/=np.linalg.norm(x)
 axes=np.vstack([x,np.cross(view,x)]).T
 meshes={n:tile(n,slot) for n in ns}
 def rect(m):
  p=m.vertices@axes
  return (p.max(0)+p.min(0))/2,np.ptp(p,axis=0)
 span=np.max([rect(m)[1] for m in meshes.values()],axis=0)
 for n,m in meshes.items():
  center=rect(m)[0]
  frame=(center+np.array([[-.5,-.5],[.5,.5]])*span)@axes.T
  rgb=raster._flatten(raster._frame(m,None,None,width,height,view,shadow=(255,255,255),bounds=frame),ground=(255,255,255))
  Image.fromarray(rgb).save(out/f'{n}-{slot}.webp',quality=94,method=5)
def overview(ns,name):
 im=Image.new('RGB',(3*250,190*len(ns)),'white')
 for i,n in enumerate(ns):
  for k in range(3):
   f=out/f'{n}-{k}.webp'
   if f.exists():im.paste(Image.open(f).resize((245,180)),(250*k,190*i))
  ImageDraw.Draw(im).text((2,i*190+6),str(n),fill='black')
 im.save(out/(name+'.png'))
if __name__=='__main__':
 sys.path.append(str(Path(__file__).resolve().parents[2]/'scripts'))
 import queued
 queued.again()
 targets=sys.argv[1:] or ['phone','cards','cables','sign','postcard']
 for brief in targets:
  ns=[n for n in sorted(designs) if rows[n-1]['brief']==brief]
  for slot in range(3):render(brief,slot,ns)
  overview(ns,brief)
  print(brief,ns,flush=True)
