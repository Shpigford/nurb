import {matchup} from './summary.mjs'

// Group by the first deal, even after a ticket expires. A deal is twelve cards,
// not a voter. Only aggregate rates and sample sizes leave the Worker.
export const totals=`WITH RECURSIVE chain(root,id,next_game) AS (
  SELECT id,id,next_game FROM games WHERE edition>0
    AND id NOT IN (SELECT next_game FROM games WHERE next_game IS NOT NULL)
  UNION ALL
  SELECT c.root,g.id,g.next_game FROM chain c JOIN games g ON g.id=c.next_game WHERE g.edition>0
) SELECT root,v.job,v.a,v.b,sum(v.choice='A') AS left_wins,sum(v.choice='B') AS right_wins
  FROM votes v JOIN chain c ON c.id=v.game
  WHERE v.choice IN ('A','B') GROUP BY root,v.job,v.a,v.b`

// Editorial groupings only. Never infer a category from someone’s own part.
const functional=new Set(['drawer','phone','cards','cables','soap','pencils','scoop'])
export function insights(rows) {
  const groups={}
  for(const {job,a,b,left_wins,right_wins,root} of rows){
    const [left,right]=matchup({a,b,job})
    const same=left.model===right.model
    for(const scope of ['all',functional.has(job)?'functional':'decorative',job]){
      const group=groups[scope]??={models:{},configs:{},direct:{},within:{}}
      for(const [side,wins] of [[left,left_wins],[right,right_wins]]){
        // A vote against a retired design still counts for the current one.
        if(side.retired)continue
        function mark(table,key){
          const samples=table[key]??=new Map()
          const score=samples.get(root)??{wins:0,seen:0}
          score.wins+=wins
          score.seen+=left_wins+right_wins
          samples.set(root,score)
        }
        mark(group.configs,side.combo)
        if(same){
          mark(group.direct,side.effort)
          mark(group.within,side.combo)
        }else mark(group.models,side.model)
      }
    }
  }
  for(const group of Object.values(groups))for(const table of Object.values(group)){
    for(const [key,samples] of Object.entries(table)){
      let sum=0,seen=0,wins=0
      for(const score of samples.values()){
        sum+=score.wins/score.seen
        seen+=score.seen
        wins+=score.wins
      }
      table[key]={rate:Number((sum/samples.size).toFixed(6)),histories:samples.size,seen,wins}
    }
  }
  return groups
}

export async function personal(db,id){
  const {results}=await db.prepare(`WITH RECURSIVE previous(id) AS (
    SELECT ? UNION ALL SELECT games.id FROM games JOIN previous ON games.next_game=previous.id
  ) SELECT a,b,job,sum(choice='A') AS left_wins,sum(choice='B') AS right_wins
    FROM votes JOIN previous ON game=previous.id WHERE choice IN ('A','B') GROUP BY job,a,b`).bind(id).all()
  return insights(results)
}
