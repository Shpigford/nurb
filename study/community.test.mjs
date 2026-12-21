import assert from 'node:assert/strict'
import test from 'node:test'
import catalog from './catalog.mjs'
import {deal,poolFor,variant} from './match.mjs'
import {models,levels} from './public/models.mjs'
import {rank} from './public/ranking.mjs'
import {standings} from './community.mjs'

test('opening hands cover all objects, seven models and three levels with repeat exposure',()=>{
  const pool=poolFor(catalog)
  assert.deepEqual(new Set(pool.settings.keys()),new Set(Object.keys(models)))
  for(const settings of pool.settings.values())assert.equal(settings.size,3)
  assert.equal(pool.opponents.size,210)
  for(let n=0;n<200;n++){
    const cards=deal(pool)
    const counts=new Map()
    assert.equal(new Set(cards.map(card=>card.job)).size,12)
    assert.deepEqual(new Set(cards.flatMap(({a,b})=>[a.effort,b.effort])),new Set(Object.keys(levels)))
    assert.deepEqual(new Set(cards.flatMap(({a,b})=>[a.model,b.model])),new Set(Object.keys(models)))
    for(const {a,b} of cards){
      for(const c of [a,b])counts.set(variant(c),1+(counts.get(variant(c))||0))
    }
    assert.equal(counts.size,8)
    assert.ok([...counts.values()].every(n=>n===3))
    assert.equal(cards.filter(({a,b})=>a.model===b.model).length,1)
    assert.equal(new Set(cards.map(({a,b})=>[variant(a),variant(b)].sort().join('|'))).size,12)
  }
})

test('community includes zero-vote models and shows only real settings for each object',()=>{
  const {total,objects}=standings([])
  assert.equal(total,0)
  assert.equal(Object.keys(objects.all.models).length,7)
  assert.equal(Object.keys(objects.all.configs).length,21)
  assert.deepEqual(new Set(Object.keys(objects.all.direct)),new Set(Object.keys(levels)))
  for(const [key,job] of Object.entries(catalog)){
    assert.deepEqual(new Set(Object.keys(objects[key].direct)),new Set(Object.keys(levels)),key)
    assert.deepEqual(Object.keys(objects[key].configs).sort(),Object.keys(job.designs).sort())
    for(const view of ['models','configs','direct']){
      for(const row of rank(objects[key][view],view)){
        assert.ok(row.name)
        if(view==='configs')assert.ok(row.effort)
        assert.equal(row.seen,0)
      }
    }
  }
})

test('a vote against a retired design counts only for the current one',()=>{
  const [job,{designs,retired}]=Object.entries(catalog).find(([,j])=>Object.keys(j.retired).length)
  const old=Object.values(retired)[0][0],current=Object.entries(designs)[0]
  const {insights,objects}=standings([{root:1,job,a:old,b:current[1][0],left_wins:2,right_wins:1}])
  assert.deepEqual(Object.keys(insights.all.configs),[current[0]])
  assert.equal(insights.all.models[current[0].split(':')[0]].wins,1)
  assert.equal(insights.all.models[current[0].split(':')[0]].seen,3)
  assert.ok(!('opus' in objects.all.models)&&!('claude' in objects.all.models))
})

test('one win never outranks an established model and zero picks are distinct from zero wins',()=>{
  const rows=rank({
    sonnet56:{wins:1,seen:1},opus56:{wins:8,seen:20},
    fable:{wins:33,seen:55},sol:{wins:0,seen:0},gpt:{wins:0,seen:19}
  },'models')
  assert.deepEqual(rows.map(r=>r.name),[models.fable,models.opus56,models.sonnet56,models.sol,models.gpt])
  assert.deepEqual(rows.map(r=>r.early),[false,false,true,true,true])
  assert.equal(rows[3].seen,0)
  assert.equal(rows[4].seen,19)
  assert.equal(rows[4].rate,0)
})
