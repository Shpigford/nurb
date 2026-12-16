import {renderReport,goal} from './report.mjs?v=5'
import {rotation} from './rotate.mjs'

const $ = sel=>document.querySelector(sel)
const all = sel=>[...document.querySelectorAll(sel)]
const turnButton = $('#turn')
function turned(active) {
  turnButton.disabled = !active
  $('#turn span').textContent = active ? 'Reset view' : 'Drag to rotate'
}
const rotations = all('.frame').map(frame => rotation(frame, () => {
  if (turnButton.disabled) turned(true)
}))
turnButton.onclick = () => {
  rotations.forEach(side => side.reset())
  turned(false)
}
const key='nurb-picks-1', pendingKey=key+'-pending'
let session, ticket, position, view=0, count=0
let ready=false, sending=false, loading=false, reviewing=false, sequence=0, lastTap=-Infinity
let retry, queue=[]
try{ticket=localStorage.getItem(key)}catch{}
const picked=choice=>choice==='A'||choice==='B'
function remember(){
  try{
    if(queue.length)sessionStorage.setItem(pendingKey,JSON.stringify(queue))
    else sessionStorage.removeItem(pendingKey)
  }catch{}
}
// A reload may arrive before the last write. Replay only this tab's missing positions.
function resume(){
  try{
    const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'[]')
    for(const vote of pending){
      if(vote.ticket===ticket && vote.position===position && position<session.cards.length &&
        ['A','B','skip','neither'].includes(vote.choice)){
        queue.push(vote)
        position++
        if(picked(vote.choice))count++
      }
    }
  }catch{}
  remember()
}
async function api(action,body){
  const res=await fetch('/api/'+action,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
    keepalive:true,signal:AbortSignal.timeout(15000)
  })
  if(!res.ok)throw new Error(String(res.status))
  return res.json()
}
function enable(on){
  ready=on
  if (!on) {
    rotations.forEach(side => side.clear())
    turned(false)
  }
  for(const el of all('[data-pick],#view'))el.disabled=!on
}
function problem(message,fn){
  enable(false)
  retry=fn
  $('#error span').textContent=message
  $('#error').hidden=false
}
$('#retry').onclick=()=>{
  $('#error').hidden=true
  retry()
}
function progress(){
  const unlocked=count>=session.unlock, target=goal(count)
  $('#track').max=target
  $('#track').value=count
  $('#number').textContent=count.toLocaleString()+' pick'+(count===1?'':'s')
  $('#track').title=count+' / '+target+' picks'
  $('#report').hidden=!unlocked
  $('#report').textContent=reviewing?'Keep voting →':'My results'
  $('#reveal').hidden=!unlocked
  let message
  const left=target-count
  if(!count)message='Pick 12 designs to reveal your favorite AI and thinking level.'
  else if(!unlocked)message=left+' more '+(left===1?'pick':'picks')+' to reveal your favorite AI and thinking level.'
  else if(count===session.unlock)message='Your match is ready.'
  else if(count===25)message='Your thinking level comparison is ready.'
  else if(count===50)message='Your most picked prints are ready.'
  else if(count%100===0)message=count.toLocaleString()+' picks and counting!'
  else if(count<25)message=left+' more to compare thinking levels.'
  else if(count<50)message=left+' more to see your top prints.'
  else message='Next milestone at '+target.toLocaleString()+' picks.'
  $('#hint b').hidden=count>0
  $('#hint span').textContent=message
}
function preload(id,v){
  const image=new Image()
  image.src='/models/'+id+'-'+v+'.webp'
  return image.decode().then(()=>image)
}
async function draw(){
  const render=++sequence
  enable(false)
  if(reviewing||loading||!$('#error').hidden)return
  if(position===session.cards.length){
    $('#brief').textContent='Loading more designs…'
    return
  }
  const card=session.cards[position]
  const next=session.cards[position+1]
  const current=await Promise.all([preload(card.a,view),preload(card.b,view)]).catch(()=>null)
  if(render!==sequence||!$('#error').hidden)return
  if(!current)return problem('Couldn’t load both designs.',draw)
  $('#brief').textContent=card.prompt
  $('#view span').textContent=card.views[1-view]
  all('.frame').forEach((f,i)=>{
    const img=current[i]
    img.alt=card.title+' '+('AB'[i])+', '+card.views[view]
    f.replaceChildren(img)
    rotations[i].show('/rotation/'+(i ? card.b : card.a)+'-'+view+'.bin')
    f.parentElement.classList.remove('chosen')
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:145})
  })
  enable(true)
  if(next)for(const id of [next.a,next.b])preload(id,0).catch(()=>{})
  for(const id of [card.a,card.b])preload(id,1-view).catch(()=>{})
}
async function play(){
  if(loading)return
  sequence++
  enable(false)
  loading=true
  $('#error').hidden=true
  try{
    do{
      session=await api('play',{ticket,continuous:true})
      ticket=session.ticket
      try{localStorage.setItem(key,ticket)}catch{}
    }while(session.finished)
  }catch{
    loading=false
    return problem('Couldn’t load your matchups.',play)
  }
  loading=false
  position=session.votes.length
  count=session.total
  view=0
  queue=[]
  resume()
  progress()
  draw()
  if(queue.length)save()
  else if(reviewing)results()
}
async function save(){
  if(sending)return
  sending=true
  try{
    while(queue.length){
      await api('pick',queue[0])
      queue.shift()
      remember()
    }
  }catch(e){
    sending=false
    if(e.message==='409'){
      queue=[]
      remember()
      return play()
    }
    problem(e.message==='429'?'Take a breather and retry in a minute.':'Couldn’t save your pick.',()=>{
      draw()
      save()
    })
    return
  }
  sending=false
  if(reviewing)return results()
  if(position===session.cards.length)play()
}
function pick(choice){
  if(!ready||performance.now()-lastTap<240||$('dialog').open)return
  lastTap=performance.now()
  enable(false)
  const button=$('[data-pick="'+choice+'"]')
  if(button.classList.contains('pick'))button.classList.add('chosen')
  queue.push({ticket,position,choice})
  remember()
  position++
  view=0
  if(picked(choice))count++
  progress()
  const render=sequence
  setTimeout(()=>{if(sequence===render)draw()},110)
  save()
}
function toggle(){
  if(!$('#error').hidden)return
  reviewing=!reviewing
  sequence++
  enable(false)
  progress()
  $('#game').hidden=reviewing
  $('#result').hidden=!reviewing
  window.scrollTo({top:0,behavior:'instant'})
  if(reviewing){
    $('#result').textContent='Gathering your picks…'
    if(!sending&&!loading)results()
  }else if(!loading){
    if(position===session.cards.length&&!sending)play()
    else draw()
  }
}
async function results(){
  if(count<session.unlock)return toggle()
  const render=++sequence
  try{
    const data=await api('profile',{ticket})
    if(render!==sequence)return
    renderReport($('#result'),data,toggle)
    $('#result').focus({preventScroll:true})
  }catch{
    if(render===sequence)problem('Couldn’t load your results.',results)
  }
}
for(const el of all('[data-pick]'))el.onclick=()=>pick(el.dataset.pick)
$('#view').onclick=()=>{if(ready){view=1-view;draw()}}
$('#report').onclick=$('#reveal').onclick=toggle
$('#info').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('dialog').open)return
  if(e.key==='Escape'&&reviewing)return toggle()
  const choice={ArrowLeft:'A',ArrowRight:'B'}[e.key]
  if(ready&&choice){e.preventDefault();pick(choice)}
})
play()
