import catalog from './catalog.mjs'

const lookup=new Map()
// Retired designs leave the ballot, but their votes still need a name.
for(const [job,data] of Object.entries(catalog)){
  for(const [retired,designs] of [[false,data.designs],[true,data.retired??{}]]){
    for(const [combo,ids] of Object.entries(designs)){
      const [model,effort]=combo.split(':')
      for(const id of ids)lookup.set(id,{model,effort,combo,job,retired})
    }
  }
}
export function matchup({a,b,job}){
  const left=lookup.get(a),right=lookup.get(b)
  if(left?.job!==job||right?.job!==job||left.combo===right.combo)throw Error('Unmapped matchup in '+job)
  return [left,right]
}

export const pct=(n,total)=>total?(100*n/total).toFixed(1)+'%':'–'
export function summarize(rows){
  const models={},configs={},direct={},jobs={},pairings={},efforts={}
  let left=0,right=0,neither=0,skips=0,complete=0
  for(const r of rows){
    const [a,b]=matchup(r)
    left+=r.left_wins
    right+=r.right_wins
    neither+=r.neither
    skips+=r.skipped
    if(r.complete)complete+=r.exposures
    const byJob=jobs[catalog[r.job].title]??={}
    const headToHead=(table,x,y)=>{
      const [first,second]=[x,y].sort()
      const entry=table[first+' vs '+second]??={first:0,second:0,neither:0,skips:0}
      entry.first+=x===first?r.left_wins:r.right_wins
      entry.second+=x===first?r.right_wins:r.left_wins
      entry.neither+=r.neither
      entry.skips+=r.skipped
    }
    if(a.model===b.model)headToHead(efforts,a.effort,b.effort)
    else headToHead(pairings,a.model,b.model)
    for(const [option,won,lost] of [[a,r.left_wins,r.right_wins],[b,r.right_wins,r.left_wins]]){
      function mark(table,key){
        const row=table[key]??={picks:0,losses:0,neither:0,skips:0}
        row.picks+=won
        row.losses+=lost
        row.neither+=r.neither
        row.skips+=r.skipped
      }
      mark(configs,option.combo)
      if(a.model===b.model)mark(direct,option.effort)
      else mark(models,option.model)
      const cell=byJob[option.combo]??={picks:0,judged:0}
      cell.picks+=won
      cell.judged+=won+lost+r.neither
    }
  }
  for(const table of [models,configs,direct])for(const row of Object.values(table)){
    row['win rate']=pct(row.picks,row.picks+row.losses)
    row['pick rate']=pct(row.picks,row.picks+row.losses+row.neither)
  }
  for(const table of [pairings,efforts])for(const row of Object.values(table))row['first wins']=pct(row.first,row.first+row.second)
  return {models,configs,direct,jobs,pairings,efforts,left,right,neither,skips,complete}
}
