import catalog from './catalog.mjs'
import {versions} from './public/models.mjs'
import {totals,insights} from './insights.mjs'

// Keep the public site's original raw counts and zero-vote rows.
function section(title,configs,scores={}){
  const entries=(keys,table)=>Object.fromEntries([...new Set(keys)].sort().map(key=>{
    const {wins=0,seen=0}=table?.[key]||{}
    return [key,{wins,seen}]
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
  const weighted=insights(rows)
  const briefs=Object.entries(catalog)
  const all=section('All objects',briefs.flatMap(([,brief])=>Object.keys(brief.designs)),weighted.all)
  const objects={all}
  for(const [job,{title,designs}] of briefs){
    objects[job]=section(title,Object.keys(designs),weighted[job])
  }
  const total=rows.reduce((n,r)=>n+r.left_wins+r.right_wins,0)
  return {total,objects,versions,insights:weighted,updated:Date.now()}
}

export async function readStandings(db){
  const {results}=await db.prepare(totals).all()
  return standings(results)
}

export async function community(url,db,ctx){
  // One shared cache entry regardless of the object filter or query string.
  const cache=caches.default
  const key=new Request(new URL('/api/community?v=2',url.origin))
  const hit=await cache.match(key)
  if(hit)return hit
  const response=Response.json(await readStandings(db),{headers:{
    'Cache-Control':'public, max-age=0, s-maxage=60',
    'X-Content-Type-Options':'nosniff'
  }})
  ctx.waitUntil(cache.put(key,response.clone()))
  return response
}
