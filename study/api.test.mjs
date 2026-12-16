import assert from 'node:assert/strict'
import test from 'node:test'
const base='http://localhost:'+(process.env.STUDY_PORT ?? 8846)
const request=(action,body,origin=base)=>fetch(base+'/api/'+action,{
  method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
async function ok(action,body) {
  const r=await request(action,body)
  assert.equal(r.status,200)
  return r.json()
}
test('anonymous round, immutable ballots, resume and idempotent rematch',async()=>{
  assert.equal((await fetch(base+'/join',{method:'POST'})).status,404)
  assert.equal((await request('play',{},'https://example.org')).status,403)
  const {ticket,cards}=await ok('play',{})
  assert.equal(cards.length,12)
  assert.ok(cards.every(c=>!c.models))
  const submit=(position,choice)=>request('pick',{position,choice,ticket})
  assert.equal((await submit(1,'B')).status,409)
  assert.equal((await submit(0,'bad')).status,400)
  assert.equal((await submit(12,'A')).status,400)
  assert.equal((await request('pick',{ticket:crypto.randomUUID(),position:0,choice:'A'})).status,409)
  assert.deepEqual((await Promise.all([submit(0,'A'),submit(0,'A')])).map(r=>r.status),[200,200])
  assert.equal((await submit(0,'B')).status,409)
  const votes=['A','B','neither','skip','A','B','B','A','B','B','B','A']
  for(let i=1;i<12;i++){
    const state=await ok('play',{ticket,again:true})
    assert.deepEqual(state.cards,cards)
    assert.deepEqual(state.votes,votes.slice(0,i))
    assert.equal((await submit(i,votes[i])).status,200)
  }
  const saved=await ok('play',{ticket})
  assert.deepEqual(saved.votes,votes)
  assert.equal(saved.finished,true)
  assert.ok(saved.cards.every(c=>c.models?.length===2))
  const start=()=>ok('play',{ticket,again:true})
  const [a,b]=await Promise.all([start(),start()])
  assert.notEqual(a.ticket,ticket)
  assert.deepEqual(a,b)
  assert.deepEqual(b.votes,[])
  await ok('pick',{ticket:a.ticket,position:0,choice:'skip'})
  assert.deepEqual((await start()).votes,['skip'])
})

test('continuous play unlocks a private result only for real picks, keeps scores across boundaries',async()=>{
  const open=ticket=>ok('play',{ticket,continuous:true})
  let hand=await open()
  const dealt=new Set()
  const count=async num=>{
    const again=await open(hand.ticket)
    assert.equal(again.total,num)
    assert.ok(again.cards.every(x=>!x.models&&!x.effort))
    hand=again
  }
  for(let round=0;round<3;round++){
    const {ticket,cards}=hand
    assert.equal(cards.length,12)
    for(const c of cards){
      const k=[c.a,c.b].sort().join()
      assert.ok(!dealt.has(k))
      dealt.add(k)
    }
    for(let position=0;position<12;position++){
      const choice=position===0?'skip':position===1?'neither':position%2?'A':'B'
      await ok('pick',{ticket,position,choice})
      if(round===0&&position===11)assert.equal((await request('profile',{ticket,total:500})).status,403)
      if(round===1&&position===2)assert.equal((await request('profile',{ticket})).status,403)
      if(round===1&&position===3){
        const report=await ok('profile',{ticket,breakdown:true})
        assert.deepEqual(report.insights.all.direct,{})
        assert.equal(report.count,12)
        assert.equal(report.direct,null)
        assert.deepEqual(report.picks[0].ids,[cards[3].a,cards[3].b])
        assert.equal(report.picks[0].choice,'A')
        for(const c of cards.slice(4))assert.equal(report.picks.some(p=>p.ids.includes(c.a)&&p.ids.includes(c.b)),false)
      }
    }
    await count((round+1)*10)
    assert.notEqual(ticket,hand.ticket)
    const retry=await open(ticket)
    assert.deepEqual(retry,hand)
  }
  const report=await ok('profile',{ticket:hand.ticket,breakdown:true})
  for(const [key,score] of Object.entries(report.scores)){
    assert.equal(report.insights.all.configs[key].seen,score.seen)
    assert.equal(report.insights.all.configs[key].wins,score.wins)
  }
  assert.equal(report.count,30)
  assert.ok(report.direct)
  assert.equal(report.picks.length,12)
  assert.equal(Object.values(report.scores).reduce((sum,r)=>sum+r.seen,0),60)
  assert.equal(Object.values(report.favorites).reduce((sum,r)=>sum+r.wins,0),30)
  assert.equal((await request('profile',{ticket:crypto.randomUUID()})).status,409)
})

test('community endpoint is read-only, public, cached and aggregate only',async()=>{
  assert.equal((await request('community',{})).status,405)
  const response=await fetch(base+'/api/community')
  assert.equal(response.status,200)
  assert.match(response.headers.get('cache-control'),/s-maxage=60/)
  const report=await response.json()
  assert.deepEqual(Object.keys(report).sort(),['insights','objects','total','updated','versions'])
  assert.equal(Object.keys(report.objects).length,13)
  const wins=table=>Object.values(table).reduce((n,r)=>n+r.wins,0)
  const {models,configs,direct}=report.objects.all
  assert.equal(wins(models)+wins(direct),report.total)
  assert.equal(wins(configs),report.total)
  assert.ok(!JSON.stringify(report).match(/ticket|[a-f0-9]{14}|game|sequence/))
})

test('desktop origins can vote and fetch rotations, arbitrary sites cannot submit',async()=>{
  for(const origin of ['tauri://localhost','http://tauri.localhost','http://localhost:1420']){
    const options=await fetch(base+'/api/play',{method:'OPTIONS',headers:{origin}})
    assert.equal(options.status,204)
    assert.equal(options.headers.get('Access-Control-Allow-Origin'),origin)
    const res=await request('play',{continuous:true},origin)
    assert.equal(res.status,200)
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin)
    const {cards}=await res.json()
    const view=await fetch(base+'/rotation/'+cards[0].a+'-0.bin',{headers:{origin}})
    assert.equal(view.headers.get('Access-Control-Allow-Origin'),'*')
    await view.body.cancel()
    const stats=await fetch(base+'/api/community',{headers:{origin}})
    assert.equal(stats.headers.get('Access-Control-Allow-Origin'),origin)
    await stats.body.cancel()
  }
  for(const origin of ['null','tauri://evil','http://localhost:1421']){
    const res=await request('play',{},origin)
    assert.equal(res.status,403)
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),null)
  }
})
