from pathlib import Path
import json,csv,sys,time
from paths import research
root=research/'expansion'
rows=list(csv.DictReader((root/'private/key.csv').open()))
def directory(n):return root/'private'/rows[int(n)-1]['design']
if __name__=='__main__':
 for n in (sys.argv[1:] or range(1,31)):
  p=directory(n)
  row=rows[int(n)-1]
  if not (p/'time.json').exists():continue
  print(n,row['brief'],row['agent'][:3],round(json.load((p/'time.json').open())['seconds']),len((p/'reply.txt').read_text()),end=' • ')
  for f in p.glob('*.info.json'):
   d=json.load(f.open());c=json.load((p/(d['name']+'.checks.json')).open()) if (p/(d['name']+'.checks.json')).exists() else {}
   print(d['name'],tuple(round(x,1) for x in d.get('size',[])),d.get('grams','held'),('ref' if d.get('reference') else ''),str(list(set(tuple(i) for i in d.get('findings',[]))))[:65],[(x['name'],x.get('value')) for x in c.get('params',[]) if isinstance(x.get('value'),(str,bool))],end=' • ')
  print()
