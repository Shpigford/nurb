import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import worker from './worker.mjs'
import {poolFor} from './match.mjs'
import {readStandings} from './community.mjs'
import {summarize} from './summary.mjs'
import catalog from './catalog.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
function local(){
  const db=new DatabaseSync(':memory:')
  db.exec(read('./schema.sql'))
  const env={
    REQUESTS:{limit:()=>({success:true})},
    POLL:{
      prepare(sql){
        const statement=db.prepare(sql)
        return {all(){return {results:statement.all()}},bind(...args){
          return {first:()=>statement.get(...args),all:()=>({results:statement.all(...args)})}
        }}
      },
      batch(statements){
        db.exec('BEGIN')
        try{
          const rows=statements.map(s=>s.all())
          db.exec('COMMIT')
          return rows
        }catch(e){db.exec('ROLLBACK');throw e}
      }
    }
  }
  async function post(route,data){
    const r=await worker.fetch(new Request('http://localhost/api/'+route,{method:'POST',body:JSON.stringify(data),
      headers:{origin:'http://localhost','content-type':'application/json'}}),env)
    assert.equal(r.status,200)
    return r.json()
  }
  return {db,post,community:()=>readStandings(env.POLL)}
}

test('multiple shuffles, community results, private tally and resumable profile agree',async()=>{
  const {db,post,community}=local()
  const size=poolFor(catalog).byKey.size
  const count=Math.ceil(size*2/12)*12+12
  let ticket,previous
  const used=new Set()
  for(let n=0;n<count;n+=12){
    const hand=await post('play',{ticket,continuous:true})
    assert.equal(hand.total,n)
    ticket=hand.ticket
    for(const [position,c] of hand.cards.entries()){
      if(used.size===size)used.clear()
      const k=[c.a,c.b].sort().join()
      assert.ok(!used.has(k))
      assert.notEqual(c.title,previous)
      previous=c.title
      used.add(k)
      const vote={position,ticket,choice:position%3?'A':'B'}
      await post('pick',vote)
      if(!position)await post('pick',vote)
    }
    if(n%120===0){
      const report=await post('profile',{ticket})
      assert.equal(report.count,n+12)
      assert.equal(report.picks.length,12)
    }
  }
  const report=await post('profile',{ticket})
  const stats=summarize(db.prepare(read('./tally.sql')).all())
  assert.equal(report.count,count)
  assert.deepEqual([stats.left,stats.right,stats.complete],[count*2/3,count/3,count])
  for(const [k,v] of Object.entries(report.scores)){
    assert.equal(stats.configs[k].picks,v.wins)
    assert.equal(stats.configs[k].picks+stats.configs[k].losses,v.seen)
  }
  for(const [k,v] of Object.entries(report.direct))assert.equal(stats.direct[k].picks,v.wins)
  const counted=t=>Object.values(t).reduce((n,r)=>n+r.picks,0)
  assert.equal(counted(stats.models)+counted(stats.direct),count)
  const {total,objects}=await community()
  assert.equal(total,count)
  assert.deepEqual(objects.all.configs,report.scores)
  assert.deepEqual(objects.all.direct,report.direct)
  for(const [key,score] of Object.entries(objects.all.models)){
    assert.equal(score.wins,stats.models[key].picks)
    assert.equal(score.seen,stats.models[key].picks+stats.models[key].losses)
  }
  for(const [job,item] of Object.entries(objects)){
    if(job==='all')continue
    assert.equal(Object.values(item.configs).reduce((n,r)=>n+r.wins,0),
      db.prepare('select count(*) as n from votes where job=?').get(job).n)
  }
  db.close()
})
test('private test tickets do not leak picks into the public totals after a rollover',async()=>{
  const {db,post,community}=local()
  let {ticket}=await post('play',{continuous:true})
  db.exec('UPDATE games SET edition=-1')
  for(let i=0;i<25;i++){
    await post('pick',{position:i%12,ticket,choice:i%3?'B':'neither'})
    if(i%12===11)ticket=(await post('play',{ticket,continuous:true})).ticket
  }
  assert.equal((await post('profile',{ticket})).count,16)
  assert.equal(db.prepare(read('./tally.sql')).all().length,0)
  assert.equal((await community()).total,0)
  db.close()
})
test('older Medium replays count earlier picks but no skips, including after upgrade',async()=>{
  const {db,post,community}=local()
  const old=Object.entries(catalog).map(([job,c])=>{
    const sides=Object.keys(c.designs).filter(k=>k.endsWith(':medium')).map(k=>({model:k.split(':')[0],id:c.designs[k][0]}))
    return {job,a:sides[0],b:sides[1]}
  })
  const a=crypto.randomUUID(),b=crypto.randomUUID()
  const insert=db.prepare('INSERT INTO games(ticket,sequence,edition,next_game) VALUES (?,?,?,?)')
  insert.run(a,JSON.stringify(old),1,2)
  insert.run(b,JSON.stringify(old),2,null)
  for(let i=0;i<12;i++)await post('pick',{ticket:a,position:i,choice:i?'A':'skip'})
  await post('pick',{ticket:b,position:0,choice:'B'})
  const next=await post('play',{ticket:a,continuous:true})
  assert.equal(next.ticket,b)
  assert.equal(next.total,12)
  const report=await post('profile',{ticket:b})
  assert.equal(report.count,12)
  assert.equal(report.picks[0].choice,'B')
  assert.ok(Object.keys(report.scores).every(k=>k.endsWith(':medium')))
  assert.ok(db.prepare(read('./tally.sql')).all().every(row=>row.cohort==='original'))
  assert.equal((await community()).total,12)
  db.close()
})
test('only decided picks count and same-model matches stay out of the model table',async()=>{
  const {db,community}=local()
  const first=[...poolFor(catalog).byKey.values()]
  const direct=first.find(c=>c.a.model===c.b.model)
  const different=first.find(c=>c.a.model!==c.b.model)
  const game=db.prepare("INSERT INTO games(ticket,sequence) VALUES ('private','[]') RETURNING id").get().id
  const save=db.prepare('insert into votes(game,position,job,a,b,choice) values (?,?,?,?,?,?)')
  for(const [i,choice] of ['A','skip','neither','B'].entries()){
    const {a,b,job}=i===0?direct:different
    save.run(game,i,job,a.id,b.id,choice)
  }
  const page=await community()
  const all=page.objects.all
  assert.equal(page.total,2)
  assert.deepEqual(all.direct[direct.a.effort],{wins:1,seen:1})
  assert.deepEqual(all.direct[direct.b.effort],{wins:0,seen:1})
  assert.deepEqual(all.models[different.b.model],{wins:1,seen:1})
  assert.deepEqual(all.models[different.a.model],{wins:0,seen:1})
  assert.deepEqual(page.objects[direct.job].direct,all.direct)
  for(const [key,job] of Object.entries(page.objects)){
    if(key!=='all'&&key!==direct.job)assert.ok(Object.values(job.direct).every(row=>row.seen===0))
  }
  const json=JSON.stringify(page)
  for(const excluded of ['private','ticket','sequence',direct.a.id,different.b.id])assert.ok(!json.includes(excluded))
  db.close()
})

test('one long history and a new voter get equal weight, without exposing their IDs',async()=>{
  const {db,community}=local()
  const {a,b,job}=[...poolFor(catalog).byKey.values()].find(c=>c.a.model!==c.b.model)
  db.exec("INSERT INTO games(id,sequence,edition,next_game) VALUES (10001,'[]',1,10002),(10002,'[]',2,NULL),(10003,'[]',1,NULL)")
  const vote=db.prepare('INSERT INTO votes VALUES (?,?,?,?,?,?)')
  for(let i=0;i<14;i++)vote.run(i<12?10001:10002,i%12,job,a.id,b.id,'A')
  vote.run(10003,0,job,a.id,b.id,'B')
  const report=await community()
  for(const group of [report.insights.all,report.insights[job]]){
    assert.deepEqual(group.models[a.model],{rate:.5,histories:2,wins:14,seen:15})
    assert.equal(group.configs[b.model+':'+b.effort].rate,.5)
    assert.deepEqual(group.direct,{})
  }
  assert.doesNotMatch(JSON.stringify(report.insights),/10001|10002|10003|root/)
  db.close()
})

test('a personal breakdown includes only the requested chain, with direct comparisons separated',async()=>{
  const {db,community,post}=local()
  const insert=db.prepare('INSERT INTO games(ticket,sequence) VALUES (?,?) RETURNING id')
  const pool=poolFor(catalog)
  const same=[...pool.byKey.values()].find(c=>c.job==='vase'&&c.a.model===c.b.model)
  const mixed=[...pool.byKey.values()].find(c=>c.job==='phone'&&c.a.model!==c.b.model)
  const ticket=crypto.randomUUID()
  const cards=Array.from({length:12},(_,i)=>i%2?same:mixed)
  for(const [token,choice] of [[ticket,'A'],[crypto.randomUUID(),'B']]){
    insert.get(token,JSON.stringify(cards))
    for(let i=0;i<cards.length;i++)await post('pick',{ticket:token,position:i,choice})
  }
  const {insights}=await community()
  assert.deepEqual(insights.functional.models,insights.phone.models)
  assert.deepEqual(insights.decorative.direct,insights.vase.direct)
  assert.deepEqual(insights.decorative.models,{})
  assert.equal(insights.all.within[same.a.model+':'+same.a.effort].rate,.5)
  const profile=await post('profile',{ticket,breakdown:true})
  assert.deepEqual(profile.insights.all.models[mixed.a.model],{wins:6,seen:6,histories:1,rate:1})
  assert.deepEqual(profile.insights.vase.within,{})
  assert.deepEqual(profile.insights.all.direct,{})
  db.close()
})
