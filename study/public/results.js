import {rank,minimum} from './ranking.mjs'

const $=selector=>document.querySelector(selector)
const tabs=[...document.querySelectorAll('[data-view]')]
const select=$('#object')
const params=new URLSearchParams(location.search)
const headings={models:'Model',configs:'Model + level',direct:'Level'}
const descriptions={
  models:'between different models',
  configs:'across all model and level combinations',
  direct:'between two thinking levels of the same model'
}
let view=tabs.some(t=>t.dataset.view===params.get('view'))?params.get('view'):'models'
let stats,busy=false
const count=n=>n.toLocaleString('en-US')
function row({name,effort,wins,seen,rate,early}){
  const line=document.createElement('tr')
  if(early)line.className='early'
  const title=document.createElement('th')
  title.scope='row'
  title.textContent=name
  if(effort){
    const sub=document.createElement('small')
    sub.textContent=effort
    title.append(' ',sub)
  }
  line.append(title)
  line.insertCell().textContent=count(wins)
  line.insertCell().textContent=count(seen)
  const cell=line.insertCell()
  if(seen){
    const bar=document.createElement('meter')
    bar.setAttribute('aria-hidden','true')
    bar.value=rate
    cell.append(bar)
  }
  const text=document.createElement('span')
  text.textContent=seen?(rate*100).toFixed(1)+'%':'–'
  cell.append(text)
  return line
}
function render(){
  const object=stats.objects[select.value]
  const rows=rank(object[view],view)
  const total=rows.reduce((n,r)=>n+r.wins,0)
  for(const button of tabs)button.setAttribute('aria-pressed',String(button.dataset.view===view))
  $('#context').textContent=count(total)+(total===1?' pick ':' picks ')+descriptions[view]+'.'
  $('#label').textContent=headings[view]
  $('tbody').replaceChildren(...rows.map(row))
  $('table').hidden=!total
  $('#empty').hidden=!!total
  $('#note').hidden=!total||!rows.some(r=>r.early)
  $('#note').textContent=rows.every(r=>r.early)
    ?'Early results. Entries need '+minimum+' duels to rank. Listed alphabetically for now.'
    :'Ranked by win rate after '+minimum+' duels. Smaller samples follow in alphabetical order.'
  $('#standings').hidden=false
}
function filter(){
  const query=new URLSearchParams()
  if(view!=='models')query.set('view',view)
  if(select.value!=='all')query.set('object',select.value)
  history.replaceState(null,'',location.pathname+(query.size?'?'+query:''))
  render()
}
select.onchange=filter
for(const tab of tabs)tab.onclick=()=>{
  view=tab.dataset.view
  filter()
}
async function refresh(){
  if(busy||document.hidden)return
  busy=true
  $('#retry').disabled=true
  try{
    // Cloudflare cache hits can set a four-hour browser TTL. Poll the shared edge cache every time.
    const r=await fetch('/api/community',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
    if(!r.ok)throw Error()
    const data=await r.json()
    const current=select.value||params.get('object')
    if(!stats||Object.keys(stats.objects).join()!==Object.keys(data.objects).join()){
      const choices=Object.entries(data.objects).map(([key,o])=>new Option(o.title,key))
      select.replaceChildren(...choices)
      select.value=choices.some(opt=>opt.value===current)?current:'all'
    }
    stats=data
    const tally=document.createElement('b')
    tally.textContent=count(data.total)+(data.total===1?' blind pick':' blind picks')
    const time=new Date(data.updated).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})
    $('#total').replaceChildren(tally,' · Updated '+time+'.')
    $('#warning').hidden=true
    render()
  }catch{
    if(!stats)$('#total').textContent='Results unavailable.'
    $('#warning span').textContent=stats?'Showing the last count. Couldn’t refresh results.':'Couldn’t load community votes.'
    $('#warning').hidden=false
  }finally{busy=false;$('#retry').disabled=false}
}
$('#retry').onclick=refresh
document.addEventListener('visibilitychange',refresh)
setInterval(refresh,60000)
refresh()
