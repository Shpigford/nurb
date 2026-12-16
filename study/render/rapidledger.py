import csv,json,datetime
from pathlib import Path
from rapidlist import rows,root,directory
import hashlib
def read(f):return json.loads(f.read_text()) if f.exists() else {}
from paths import study
used=read(study/'sources.json')
ledger=[]
for i,r in enumerate(rows,1):
 p=directory(i)
 result=read(p/'result.json')
 time=read(p/'time.json')
 submission=read(p/'submission.json')
 if not submission:continue
 assert submission['request']==(root/'briefs'/(r['brief']+'.txt')).read_text().strip()
 applied=read(p/'applied.json')
 if r['agent']=='grok':
  model=applied['x.ai/sessionDetail']['currentModelId']
  assert model=='grok-4.7'
 elif r['agent']=='claude':
  model=','.join(result.get('modelUsage',{}))
  assert model=='claude-sonnet-5-5'
 else:
  model=next(a['currentValue'] for a in applied if a.get('category')=='model')
  assert model=={'codex':'gpt-6.3-astra','antigravity':'gemini-4-neon'}[r['agent']]
 info=[read(f) for f in p.glob('*.info.json')]
 did=hashlib.sha256(('A/B-v1'+p.name).encode()).hexdigest()[:14]
 usage=result.get('_meta',{}).get('usage',{})
 state=result.get('stopReason') or result.get('subtype') or ('timeout' if time.get('seconds',0)>=899 else 'incomplete')
 show=did in used
 if show:assert used[did]==['R',i]
 note='included' if show else 'excluded'
 if not time:note='in progress'
 elif not info:note='no object'
 elif i==4:note='probe only'
 elif not show and not used:note='review'
 if show and state=='timeout':note='visual only, geometry built before time limit'
 ledger.append(dict(**r,started=datetime.datetime.fromtimestamp(submission['submitted'],datetime.timezone.utc).isoformat(timespec='seconds'),requested_effort='medium',model=model,status=state,elapsed_s=round(time.get('seconds',0),1),reported_usd=result.get('total_cost_usd',''),reported_usd_ticks=usage.get('costUsdTicks',''),parts=' '.join(a['name'] for a in info),slices=' '.join(a['status'] for a in info),view=did if show else '',note=note))
with (root/'private/runs.csv').open('w') as f:
 w=csv.DictWriter(f,fieldnames=list(ledger[0]));w.writeheader();w.writerows(ledger)
print(len(ledger),'records',sum(bool(v['view']) for v in ledger),'included',sum(v['status']=='timeout' for v in ledger),'timeouts',round(sum(v['reported_usd'] or 0 for v in ledger),3),'USD reported by Claude')
