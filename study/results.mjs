import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {models as modelNames} from './public/models.mjs'
import {summarize,pct} from './summary.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const sql=readFileSync('tally.sql','utf8')
const where=process.argv.includes('--local')?['--local']:['--remote']
const raw=execFileSync('npx',['--yes','wrangler@4.170.0','d1','execute','nurb-drawer-votes',...where,'--command',sql,'--json'],{encoding:'utf8',env:{...process.env,WRANGLER_SEND_METRICS:'false'},maxBuffer:16*1024*1024})
const rows=JSON.parse(raw)[0].results
console.log('nurb  /  Which would you print?   '+new Date().toISOString().slice(0,16)+' UTC')
console.log(Object.entries(modelNames).map(([key,name])=>key+' = '+name).join(' · '))
console.log('Anonymous preferences. One person may vote many times. Win rate omits neither and skips. Pick rate counts neither against both designs.')
function report(title,records,full=false){
  const {models,configs,direct,jobs,pairings,efforts,left,right,neither,skips,complete}=summarize(records)
  console.log('\n'+title+'  ·  '+(left+right)+' picks  ·  '+neither+' neither  ·  '+skips+' skips  ·  '+complete/12+' completed batches of 12')
  if(!records.length)return
  console.log('A won '+pct(left,left+right)+' of decisive picks. Each model and requested thinking level')
  console.table(configs)
  if(!full)return
  console.log('Different models only')
  console.table(models)
  console.table(pairings)
  console.log('Same model at two different thinking levels')
  console.table(direct)
  console.table(efforts)
  console.log('Picks / judged appearances by job and configuration')
  const table={}
  for(const [job,entries] of Object.entries(jobs))for(const [config,v] of Object.entries(entries)){
    const row=table[config]??={}
    row[job]=v.picks+'/'+v.judged
  }
  console.table(table)
}
report('Community, all public games',rows,true)
const modern=rows.filter(r=>r.cohort!=='original')
report('Continuous game, all votes',modern,true)
report('First 12 matchups, including partial play',modern.filter(r=>r.cohort==='first'))
report('Beyond the first 12',modern.filter(r=>r.cohort==='later'))
report('Original Medium game',rows.filter(r=>r.cohort==='original'),true)
console.log('Compare within tasks and opponents. Design availability and exposure vary across settings.')
