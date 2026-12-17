import assert from 'node:assert/strict'
import test from 'node:test'
import {renderReport} from './public/report.mjs'

test('personal reports show counts but withhold the match and share claim until 50 picks',()=>{
  const node={querySelector:()=>({})}
  const scores={'opus:high':{wins:6,seen:7},'gpt:high':{wins:1,seen:7}}
  for(const count of [12,25,49,50]){
    renderReport(node,{count,scores,picks:[],favorites:[],direct:count>=25?{}:null})
    assert.match(node.innerHTML,/Your head-to-heads/)
    assert.equal(node.innerHTML.includes('Your strongest match'),count===50)
    assert.equal(node.innerHTML.includes('My%20best%20match'),count===50)
    if(count===49)assert.match(node.innerHTML,/1 more pick to see/)
  }
})
