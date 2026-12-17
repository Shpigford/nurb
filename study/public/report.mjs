import {levels,getName,getLevel,label} from './models.mjs'
const url='https://study.nurb.app/'
const ratio=({wins,seen})=>wins/seen
export const goal=n=>[12,25,50].find(g=>g>n)??(Math.floor(n/100)+1)*100

// Requiring two appearances avoids declaring a winner from a single lucky matchup.
export function rank(scores){
  const rows=Object.entries(scores).map(([key,row])=>({key,...row}))
  rows.sort((a,b)=>Number(b.seen>=2)-Number(a.seen>=2)||ratio(b)-ratio(a)||b.seen-a.seen||a.key.localeCompare(b.key))
  const first=rows[0]
  const top=rows.filter(r=>r.seen>=2&&r.wins>0&&ratio(r)===ratio(first)&&r.seen===first.seen)
  return {rows,top}
}
function chart(rows,format){
  return rows.map(row=>'<div class="row"><span>'+format(row.key)+'</span>'+
    '<meter min="0" max="'+row.seen+'" value="'+row.wins+'" aria-label="Pick rate"></meter>'+
    '<span class="fraction"><b>'+row.wins+'</b> / '+row.seen+'</span></div>').join('')
}
function levelReport(data){
  const intro='<h2>Thinking levels</h2>'
  if(!data.direct)return intro+'<p>Make '+(25-data.count)+' more '+(data.count===24?'pick':'picks')+' to see which level you prefer when both designs come from the same AI.</p><progress value="'+data.count+'" max="25" aria-label="Progress toward 25 picks"></progress>'
  const rows=Object.keys(levels).filter(key=>data.direct[key]).map(key=>({key,...data.direct[key]}))
  if(!rows.length)return intro+'<p>Keep voting to compare two settings on the same AI.</p>'
  return intro+'<p>Your picks when the same AI used two different thinking levels.</p>'+chart(rows,key=>levels[key])
}
function gallery(data){
  if(data.count<50)return '<h2>Top prints</h2><p>At 50 picks, see which designs you kept choosing against different opponents.</p>'
  const prints=data.favorites.slice(0,3).map(item=>
    '<figure><img loading="lazy" src="/models/'+item.id+'-0.webp" alt="'+item.title+'"><figcaption>'+label(item.name)+'<small>'+item.wins+' '+(item.wins===1?'pick':'picks')+'</small></figcaption></figure>')
  return '<h2>Top prints</h2><div class="prints">'+prints.join('')+'</div>'
}
function recentCard({title,names,ids,choice}){
  const sides=ids.map((id,i)=>{
    const won=choice==='AB'[i]
    return '<div class="'+(won?'picked':'')+'"><img loading="lazy" src="/models/'+id+'-0.webp" alt="'+(won?'Your pick':'Other design')+'">'+getName(names[i])+'<small>'+getLevel(names[i])+'</small></div>'
  })
  return '<article><h3>'+title+'</h3><div class="name">'+sides.join('')+'</div></article>'
}
export function renderReport(node,data,back){
  const {rows,top:leaders}=rank(data.scores)
  const remaining=50-data.count
  const top=remaining>0?[]:leaders
  const leader=top[0]
  const one=top.length===1
  const headline=remaining>0?'Your picks so far':one?getName(leader.key)+' <span>'+getLevel(leader.key)+' thinking</span>':top.length?'Your top picks tied.':'Still wide open.'
  let summary=one?'You picked it '+leader.wins+' out of '+leader.seen+' times.':top.map(r=>label(r.key)).join(' / ')
  if(remaining>0)summary=remaining+' more '+(remaining===1?'pick':'picks')+' to see which model and thinking level you prefer.'
  else if(!summary)summary='Keep voting to give each combination another chance.'
  const counts=data.count.toLocaleString()+' blind picks'
  const examples=remaining>0?[]:one?data.favorites.filter(d=>d.name===leader.key).slice(0,2):
    top.length?top.slice(0,2).map(r=>data.favorites.find(d=>d.name===r.key)):data.favorites.slice(0,2)
  if(top.length===2)summary=top.map(r=>label(r.key)).join(' and ')+' each won '+leader.wins+' of '+leader.seen+' times.'
  if(top.length>2)summary=top.length+' combinations each won '+leader.wins+' of '+leader.seen+' times. Keep voting to break the tie.'
  const images=examples.map(d=>'<img src="/models/'+d.id+'-0.webp" alt="'+d.title+', '+label(d.name)+'">').join('')
  const result=one?'My best match after '+counts+' was '+label(leader.key)+'.':'I made '+counts+' between AI-designed 3D prints.'
  const tweet='https://twitter.com/intent/tweet?text='+encodeURIComponent(result+' Which AI designs things you’d actually print?')+'&url='+encodeURIComponent(url)
  node.innerHTML='<section class="hero"><div><p><b>'+(one?'Your strongest match so far':counts)+'</b></p><h1>'+headline+'</h1><p>'+summary+'</p>'+
    '<div class="ctas"><a class="btn ink" target="_blank" rel="noopener noreferrer" href="'+tweet+'">Share on X ↗</a><button id="copy" class="link">Copy link</button></div>'+
    '</div>'+(images?'<div class="examples">'+images+'</div>':'')+'</section>'+
    '<p class="compare"><a class="link" href="/results">See community results →</a></p>'+
    '<div class="breakdown"><section><h2>Your head-to-heads</h2>'+
    '<p>Picks out of appearances. After 50 picks, we compare rates for combinations you’ve seen at least twice. More appearances break a tie.</p>'+
    chart(rows,label)+'</section><div><section>'+levelReport(data)+'</section><section>'+gallery(data)+'</section></div></div>'+
    '<h2>Your last 12 picks</h2><p>Orange outlines mark your picks. Only A and B votes count here.</p>'+
    '<div id="list">'+data.picks.map(recentCard).join('')+'</div>'+
    '<button id="back" class="btn ink">Keep voting →</button>'+
    '<p class="models">These are your preferences among the designs you saw. Thinking levels are the settings requested from each tool.</p>'
  node.querySelector('#back').onclick=back
  const copy=node.querySelector('#copy')
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(url);copy.textContent='Link copied'}
    catch{copy.textContent='study.nurb.app'}
  }
}
