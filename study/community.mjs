import catalog from './catalog.mjs'
import {summarize} from './summary.mjs'

// Include earlier public rounds. The result has no tickets, per-player totals or design IDs.
const totals=`SELECT v.job,v.a,v.b,sum(v.choice='A') AS left_wins,sum(v.choice='B') AS right_wins,
  0 AS neither,0 AS skipped FROM votes v JOIN games g ON g.id=v.game
  WHERE g.edition>0 AND v.choice IN ('A','B') GROUP BY v.job,v.a,v.b`

function section(title,configs,rows){
  const scores=summarize(rows)
  const entries=(keys,table)=>Object.fromEntries([...new Set(keys)].sort().map(key=>{
    const {picks=0,losses=0}=table[key]||{}
    return [key,{wins:picks,seen:picks+losses}]
  }))
  const byModel=configs.map(s=>s.split(':'))
  return {
    title,
    models:entries(byModel.map(([model])=>model),scores.models),
    configs:entries(configs,scores.configs),
    direct:entries(byModel.filter(([m,e])=>byModel.some(([n,f])=>m===n&&e!==f)).map(([,e])=>e),scores.direct)
  }
}

export function standings(rows){
  const briefs=Object.entries(catalog)
  const all=section('All objects',briefs.flatMap(([,brief])=>Object.keys(brief.designs)),rows)
  const objects={all}
  for(const [job,{title,designs}] of briefs){
    objects[job]=section(title,Object.keys(designs),rows.filter(r=>r.job===job))
  }
  const total=rows.reduce((n,r)=>n+r.left_wins+r.right_wins,0)
  return {total,objects,updated:Date.now()}
}

export async function readStandings(db){
  const {results}=await db.prepare(totals).all()
  return standings(results)
}

export async function community(url,db,ctx){
  // One shared cache entry regardless of the object filter or query string.
  const cache=caches.default
  const key=new Request(new URL('/api/community?v=1',url.origin))
  const hit=await cache.match(key)
  if(hit)return hit
  const response=Response.json(await readStandings(db),{headers:{
    'Cache-Control':'public, max-age=0, s-maxage=60',
    'X-Content-Type-Options':'nosniff'
  }})
  ctx.waitUntil(cache.put(key,response.clone()))
  return response
}
