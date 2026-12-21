import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import {deal,decode,fresh,profile,record,show,poolFor,variant} from './match.mjs'
import {goal,rank} from './public/report.mjs'
import catalog from './catalog.mjs'

import {models as names,retired} from './public/models.mjs'
const models=Object.keys(names)
const pool=poolFor(catalog)
const key=({a,b})=>[a.id,b.id].sort().join('')

test('each opaque design appears once with two angles and an actual setting',()=>{
  const seen=new Set()
  assert.equal(Object.keys(catalog).length,12)
  for(const job of Object.values(catalog)){
    assert.ok(job.views.length===2&&job.title&&job.prompt)
    // Retired designs keep their images so older picks still show them.
    for(const [name,ids,roster] of [...Object.entries(job.designs).map(e=>[...e,models]),...Object.entries(job.retired).map(e=>[...e,Object.keys(retired)])]){
      const [model,level]=name.split(':')
      assert.ok(roster.includes(model))
      assert.ok(['medium','high','xhigh'].includes(level))
      for(const id of ids){
        assert.match(id,/^[a-f0-9]{14}$/)
        assert.ok(!seen.has(id))
        seen.add(id)
        for(const n of [0,1]){
          assert.ok(fs.statSync(new URL(`./public/models/${id}-${n}.webp`,import.meta.url)).size>1000)
          assert.ok(fs.statSync(new URL(`./public/rotation/${id}-${n}.bin`,import.meta.url)).size>0)
        }
      }
    }
  }
  assert.equal(fs.readdirSync(new URL('./public/models',import.meta.url)).length,2*seen.size)
  assert.ok(pool.byKey.size>200)
  for(const {job,a,b} of pool.byKey.values()){
    assert.notEqual(variant(a),variant(b))
    for(const x of [a,b])assert.ok(catalog[job].designs[variant(x)].includes(x.id))
  }
  assert.ok([...pool.byKey.values()].some(x=>x.a.model===x.b.model))
})

test('all pairs before repeats, even across restarts, skipped cards and the reshuffle',()=>{
  const size=pool.byKey.size
  for(let trial=0;trial<24;trial++){
    let history=fresh(), prev
    const pairs=new Set()
    let count=0
    for(let n=0;n<size*2+12;n+=12){
      const cards=deal(pool,history)
      assert.equal(cards.length,12)
      if(n<12*Math.min(...pool.jobs.map(j=>j.matches.length)))assert.equal(new Set(cards.map(c=>c.job)).size,12)
      for(const c of cards){
        if(pairs.size===size)pairs.clear()
        assert.ok(pool.byKey.has(key(c)))
        assert.ok(!pairs.has(key(c)))
        assert.notEqual(prev,c.job)
        pairs.add(key(c))
        prev=c.job
      }
      const votes=['A','B','skip','neither','B','A','A','A','A','B','B','B']
      const round=decode(JSON.stringify({history,cards}))
      history=record(round.history,round.cards,votes,pool)
      count+=10
      assert.equal(history.count,count)
      assert.equal(history.dealt.length,pairs.size)
      assert.equal(Object.values(history.scores).reduce((n,r)=>n+r.wins,0),count)
      assert.equal(Object.values(history.scores).reduce((n,r)=>n+r.seen,0),2*count)
      assert.equal(Object.values(history.prints).reduce((n,r)=>n+r.wins,0),count)
      assert.ok(history.recent.length<=12)
    }
  }
})
test('returning from a repetitive older hand brings back all objects without reusing any pair',()=>{
  const prior=pool.jobs.slice(-6).flatMap(j=>j.matches.slice(0,2))
  const state=record(fresh(),prior,prior.map(()=> 'skip'),pool)
  const cards=deal(pool,state)
  assert.equal(new Set(cards.map(c=>c.job)).size,12)
  assert.notEqual(cards[0].job,prior.at(-1).job)
  for(const c of cards)assert.ok(!state.dealt.includes(key(c)))
})

test('no identities on the continuous endpoint, including on the last card',()=>{
  const hand={cards:deal(pool),history:fresh()}
  for(let i=0;i<=12;i++){
    const votes=Array(i).fill('A')
    const res=show('ticket',hand,votes,catalog)
    assert.equal(res.finished,i===12)
    for(const c of res.cards)assert.deepEqual(Object.keys(c).sort(),['a','b','prompt','title','views'])
    assert.equal(res.total,i)
    assert.equal(profile(hand,votes,catalog,pool)!==null,i===12)
  }
})
test('the reveal counts only A/B, includes only recorded choices and separates same-model duels',()=>{
  const same=[...pool.byKey.values()].filter(m=>m.a.model===m.b.model).slice(0,4)
  const cross=[...pool.byKey.values()].filter(m=>m.a.model!==m.b.model).slice(0,30)
  const history=record(fresh(),cross,Array(23).fill('B'),pool)
  const hand={cards:same,history}
  let report=profile(hand,['A','skip','neither'],catalog,pool)
  assert.equal(report.count,24)
  assert.equal(report.direct,null)
  assert.deepEqual(report.picks[0].ids,[same[0].a.id,same[0].b.id])
  report=profile(hand,['A','skip','neither','B'],catalog,pool)
  assert.equal(report.count,25)
  assert.equal(Object.values(report.direct).reduce((n,r)=>n+r.wins,0),2)
  assert.equal(report.picks.length,12)
  assert.equal(history.count,23)
})
test('older tickets remain medium and avoid repeated matchups',()=>{
  const hands=deal(pool).map(({job})=>{
    const rows=Object.entries(catalog[job].designs).filter(([c])=>c.endsWith(':medium'))
    const side=i=>({id:rows[i][1][0],model:rows[i][0].split(':')[0]})
    return {job,a:side(0),b:side(1)}
  })
  const old=decode(JSON.stringify(hands))
  const h=record(old.history,old.cards,Array(12).fill('A'),pool)
  assert.ok(Object.keys(h.scores).every(x=>x.endsWith(':medium')))
  assert.ok(deal(pool,h).every(c=>!h.dealt.includes(key(c))))
})
test('rank uses actual opportunities and handles exact ties and one-offs',()=>{
  const scores={a:{wins:2,seen:3},b:{wins:1,seen:1},c:{wins:4,seen:6},d:{wins:5,seen:9}}
  assert.deepEqual(rank(scores).top.map(x=>x.key),['c'])
  assert.equal(rank({...scores,e:{wins:4,seen:6}}).top.length,2)
  assert.equal(rank({a:{wins:1,seen:1}}).top.length,0)
  assert.deepEqual([0,11,12,24,25,49,50,99,100,201].map(goal),[12,12,25,25,50,50,100,100,200,300])
})
