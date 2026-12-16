export const handSize=12
export const unlock=12
export const variant=side=>side.model+':'+(side.effort||'medium')
const key=(a,b)=>a.id<b.id?a.id+b.id:b.id+a.id

// One unordered matchup per pair of different configurations on the same brief.
const versus=(a,b)=>a<b?a+'|'+b:b+'|'+a
export function poolFor(catalog) {
  const settings=new Map(), opponents=new Set()
  const jobs=[], byKey=new Map()
  for(const [job,{designs}] of Object.entries(catalog)){
    const sides=Object.entries(designs).flatMap(([config,ids])=>{
      const [model,effort]=config.split(':')
      if(!settings.has(model))settings.set(model,new Set())
      settings.get(model).add(config)
      return ids.map(id=>({id,model,effort}))
    })
    const matches=[],byDuel=new Map()
    for(const [i,a] of sides.entries())for(const b of sides.slice(i+1)){
      if(variant(a)===variant(b))continue
      const pair={job,a,b,key:key(a,b)}
      byKey.set(pair.key,pair)
      const duel=versus(variant(a),variant(b))
      opponents.add(duel)
      if(!byDuel.has(duel))byDuel.set(duel,[])
      byDuel.get(duel).push(pair)
      matches.push(pair)
    }
    if(matches.length)jobs.push({job,matches,byDuel})
  }
  if(jobs.length<2)throw Error('Missing opponents')
  return {jobs,byKey,settings,opponents}
}
export function fresh(){
  return {count:0,scores:{},direct:{},prints:{},recent:[],dealt:[]}
}
function mark(table,name,won){
  const row=table[name]??={wins:0,seen:0}
  row.seen++
  if(won)row.wins++
}
export function record(history,cards,votes,pool){
  const next=structuredClone(history)
  const used=new Set(next.dealt.filter(id=>pool.byKey.has(id)))
  for(const [i,choice] of votes.entries()){
    const {a,b,job}=cards[i]
    if(used.size===pool.byKey.size)used.clear()
    used.add(key(a,b))
    if(choice!=='A'&&choice!=='B') continue
    next.count++
    mark(next.scores,variant(a),choice==='A')
    mark(next.scores,variant(b),choice==='B')
    if(a.model===b.model){
      mark(next.direct,a.effort,choice==='A')
      mark(next.direct,b.effort,choice==='B')
    }
    const winner=choice==='A'?a:b
    const design=next.prints[winner.id]??={job,name:variant(winner),wins:0}
    design.wins++
    next.recent.push({job,a,b,choice})
  }
  next.dealt=[...used]
  next.recent=next.recent.slice(-12)
  return next
}

function best(items,score) {
  let winner, high=-Infinity
  for(const item of items){
    const rank=score(item)
    if(rank>high){high=rank;winner=item}
  }
  return winner
}

function shuffle(list){
  const a=[...list]
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function face({job,a,b}){
  return Math.random()<.5?{job,a,b}:{job,a:b,b:a}
}

// Seven models, with one appearing at two levels. Place the eight
// settings on a ring. Each meets both neighbors and its opposite once.
function opening({settings,jobs}){
  const models=shuffle(settings.keys())
  const levels=shuffle(['medium','high','xhigh'])
  const effort=[levels[0],...shuffle([...levels,...levels]),levels[1]]
  const chosen=[...models,models[0]].map((model,i)=>model+':'+effort[i])
  const duels=chosen.map((a,i)=>versus(a,chosen[(i+1)%chosen.length]))
  for(let i=0;i<chosen.length/2;i++)duels.push(versus(chosen[i],chosen[i+4]))
  const options=duels.map(duel=>({duel,jobs:jobs.filter(j=>j.byDuel.has(duel))}))
  const used=new Set(),cards=[]
  // Some model/effort attempts didn't produce a usable design. Assign
  // the comparisons with fewest available objects first.
  for(const item of shuffle(options).sort((a,b)=>a.jobs.length-b.jobs.length)){
    const job=best(item.jobs.filter(j=>!used.has(j.job)),Math.random)
    if(!job)return
    used.add(job.job)
    cards.push(face(best(job.byDuel.get(item.duel),Math.random)))
  }
  return shuffle(cards)
}

// Space out similar briefs, spread exposure across settings, then exhaust the
// entire catalog before repeating a pair. Every assignment stays server-side.
export function deal(pool,history=fresh()){
  if(!history.dealt.length&&!history.count&&pool.settings.size===7&&pool.jobs.length===handSize){
    for(let attempt=0;attempt<64;attempt++){
      const cards=opening(pool)
      if(cards)return cards
    }
  }
  const used=new Set(history.dealt.filter(id=>pool.byKey.has(id)))
  const last=new Map()
  let position=0
  for(const key of used){
    const match=pool.byKey.get(key)
    last.set(match.job,{match,at:position++})
  }
  const inHand=new Set()
  const seen=Object.fromEntries(Object.entries(history.scores).map(([k,v])=>[k,v.seen]))
  // Seed the level comparison so that the 25-pick reveal isn't empty by chance.
  const prior=Object.values(history.direct).reduce((n,r)=>n+r.wins,0)
  const target=Math.min(3,Math.max(0,6-prior))
  const compared=new Set(Object.keys(history.direct))
  let direct=0
  const cards=[]
  for(let i=0;i<handSize;i++){
    if(used.size===pool.byKey.size)used.clear()
    const options=pool.jobs.map(({job,matches})=>{
      const left=matches.filter(p=>!used.has(p.key))
      const age=position-(last.get(job)?.at??-handSize)
      return {job,left,age}
    }).filter(j=>j.left.length)
    const remaining=pool.byKey.size-used.size
    const chosen=best(options,o=>{
      // Once small catalogs run out, favor the least recent available
      // object. Drain a majority early enough to avoid a run at the end.
      if(o.age===1)return -100
      if(2*o.left.length>remaining)return 100
      const age=Math.min(handSize,o.age)
      return age+Math.random()*3-(inHand.has(o.job)?20:0)
    })
    inHand.add(chosen.job)
    const previous=last.get(chosen.job)?.match
    const compare=direct<target&&i>=direct*3
    const same=compare||Math.random()<.2
    const eligible=compare?chosen.left.filter(m=>m.a.model===m.b.model):[]
    const weight=side=>-Math.min(10,seen[variant(side)]||0)
    const match=best(eligible.length?eligible:chosen.left,({a,b})=>{
      const repeat=previous&&[previous.a.id,previous.b.id].some(id=>id===a.id||id===b.id)
      const freshLevel=compare&&a.model===b.model&&(!compared.has(a.effort)||!compared.has(b.effort))
      return (freshLevel?25:0)+weight(a)+weight(b)+(same===(a.model===b.model)?1.4:0)-(repeat?2:0)+Math.random()
    })
    if(match.a.model===match.b.model){
      direct++
      compared.add(match.a.effort)
      compared.add(match.b.effort)
    }
    used.add(match.key)
    last.set(chosen.job,{match,at:position++})

    for(const side of [match.a,match.b])seen[variant(side)]=(seen[variant(side)]||0)+1
    cards.push(face(match))
  }
  return cards
}
export function decode(sequence){
  const data=JSON.parse(sequence)
  return Array.isArray(data)?{cards:data,history:fresh()}:data
}
export function show(ticket,{cards,history},votes,catalog,legacy=false){
  const finished=votes.length===cards.length
  const blind=cards.map(({job,a,b})=>{
    const {title,prompt,views}=catalog[job]
    const card={title,prompt,views,a:a.id,b:b.id}
    if(legacy&&finished)card.models=[a.model,b.model]
    return card
  })
  const total=history.count+votes.filter(v=>v==='A'||v==='B').length
  return {ticket,cards:blind,votes,finished,total,unlock}
}
export function profile({cards,history},votes,catalog,pool){
  const {count,scores,direct,recent,prints}=record(history,cards,votes,pool)
  if(count<unlock)return null
  const picks=recent.reverse().map(({job,a,b,choice})=>({
    title:catalog[job].title,ids:[a.id,b.id],names:[variant(a),variant(b)],choice
  }))
  const favorites=Object.entries(prints).map(([id,item])=>({
    id,title:catalog[item.job].title,name:item.name,wins:item.wins
  })).sort((a,b)=>b.wins-a.wins)
  return {count,scores,direct:count>=25?direct:null,picks,favorites}
}
