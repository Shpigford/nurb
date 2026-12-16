import {versions} from './public/models.mjs'
import {personal} from './insights.mjs'
import {community} from './community.mjs'
import catalog from './catalog.mjs'
import {deal, decode, fresh, handSize, poolFor, profile, record, show} from './match.mjs'

const pool=poolFor(catalog)
const reply=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const reject=status=>reply(status,{error:true})
function game(db,ticket) {
  if(typeof ticket!=='string'||ticket.length!==36)return null
  return db.prepare('SELECT * FROM games WHERE ticket=? AND started>unixepoch()-2592000').bind(ticket).first()
}
async function ballots(db,id){
  const rows=await db.prepare('SELECT choice FROM votes WHERE game=? ORDER BY position').bind(id).all()
  return rows.results.map(r=>r.choice)
}
async function read(db,row){
  const hand=decode(row.sequence)
  // Older replay tickets only stored the current twelve. Recover earlier picks once.
  if(row.edition>1 && row.sequence.startsWith('[')){
    const previous=await db.prepare(`WITH RECURSIVE parents(id,sequence,edition) AS (
      SELECT id,sequence,edition FROM games WHERE next_game=?
      UNION ALL
      SELECT g.id,g.sequence,g.edition FROM games g JOIN parents p ON g.next_game=p.id
    ) SELECT sequence,(SELECT json_group_array(choice) FROM
      (SELECT choice FROM votes WHERE game=parents.id ORDER BY position)) AS votes
      FROM parents ORDER BY edition`).bind(row.id).all()
    for(const prev of previous.results){
      hand.history=record(hand.history,decode(prev.sequence).cards,JSON.parse(prev.votes),pool)
    }
  }
  return hand
}
async function create(db,prev=null,history=fresh()){
  const ticket=crypto.randomUUID()
  const sequence=JSON.stringify({cards:deal(pool,history),history})
  if(!prev)return db.prepare('INSERT INTO games(ticket,sequence) VALUES (?,?) RETURNING *').bind(ticket,sequence).first()
  // A double tap or second tab must resume the same successor, even on a lost response.
  const results=await db.batch([
    db.prepare(`INSERT INTO games(ticket,sequence,edition)
      SELECT ?,?,CASE WHEN edition<0 THEN edition-1 ELSE edition+1 END
      FROM games WHERE id=? AND next_game IS NULL`).bind(ticket,sequence,prev.id),
    db.prepare('UPDATE games SET next_game=(SELECT id FROM games WHERE ticket=?) WHERE id=? AND next_game IS NULL').bind(ticket,prev.id),
    db.prepare('SELECT * FROM games WHERE id=(SELECT next_game FROM games WHERE id=?)').bind(prev.id)
  ])
  return results[2].results[0]
}
async function session(db,data,results){
  let row=await game(db,data.ticket)
  if(!row&&results)return reject(409)
  if(!row)row=await create(db)
  let votes=await ballots(db,row.id)
  let hand=await read(db,row)
  if(results){
    const report=profile(hand,votes,catalog,pool)
    if(report&&data.breakdown===true){
      report.versions=versions
      report.insights=await personal(db,row.id)
      if(report.count<25)for(const group of Object.values(report.insights)){
        group.direct={}
        group.within={}
      }
    }
    return report?reply(200,report):reject(403)
  }
  if(votes.length===handSize&&(data.continuous===true||data.again===true)){
    const next=await create(db,row,record(hand.history,hand.cards,votes,pool))
    if(!next?.ticket)return reject(409)
    row=next
    votes=await ballots(db,row.id)
    hand=await read(db,row)
  }
  return reply(200,show(row.ticket,hand,votes,catalog,data.continuous!==true))
}
const desktop=new Set(['tauri://localhost','http://tauri.localhost','https://tauri.localhost','http://localhost:1420'])
async function poll(request,env,ctx,allowed){
  const url=new URL(request.url)
  if(url.pathname==='/api/community'){
    if(request.method!=='GET')return reject(405)
    return community(url,env.POLL,ctx)
  }
  if(!['/api/play','/api/profile','/api/pick'].includes(url.pathname))return reject(404)
  if(request.method!=='POST')return reject(405)
  if(!allowed&&request.headers.get('Origin')!==url.origin)return reject(403)
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return reject(415)
  if(Number(request.headers.get('Content-Length'))>512)return reject(413)
  const {success}=await env.REQUESTS.limit({key:request.headers.get('CF-Connecting-IP')||'local'})
  if(!success)return reject(429)
  const data=await request.json().catch(()=>null)
  if(!data||typeof data!=='object')return reject(400)
  const db=env.POLL
  if(url.pathname!=='/api/pick')return session(db,data,url.pathname==='/api/profile')
  const {ticket,position,choice}=data
  if(typeof ticket!=='string'||ticket.length!==36||!Number.isInteger(position)||position<0||position>=handSize||!['A','B','neither','skip'].includes(choice))return reject(400)
  // Trust only the two IDs from the stored deal. An old in-progress deal is a bare array.
  const stmt=db.prepare(`INSERT OR IGNORE INTO votes(game,position,job,a,b,choice)
    SELECT id, ?, json_extract(card,'$.job'), json_extract(card,'$.a.id'), json_extract(card,'$.b.id'), ?
    FROM (SELECT id,coalesce(json_extract(sequence,?),json_extract(sequence,?)) AS card
      FROM games WHERE ticket=? AND started>unixepoch()-2592000)
    AS dealt WHERE card IS NOT NULL AND ?=(SELECT count(*) FROM votes WHERE game=dealt.id)`)
  const [,check]=await db.batch([
    stmt.bind(position,choice,'$.cards['+position+']','$['+position+']',ticket,position),
    db.prepare('SELECT choice FROM votes WHERE game=(SELECT id FROM games WHERE ticket=?) AND position=?').bind(ticket,position)
  ])
  return check.results[0]?.choice===choice?reply(200,{ok:true}):reject(409)
}
export default {async fetch(request,env,ctx) {
  const origin=request.headers.get('Origin')
  const allowed=desktop.has(origin)
  let response
  try {
    response=allowed&&request.method==='OPTIONS'?new Response(null,{status:204}):await poll(request,env,ctx,allowed)
  }catch {response=reject(503)}
  // Add origin-specific headers after the shared cache lookup.
  const out=new Response(response.body,response)
  out.headers.append('Vary','Origin')
  if(allowed){
    out.headers.set('Access-Control-Allow-Origin',origin)
    out.headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS')
    out.headers.set('Access-Control-Allow-Headers','Content-Type')
    out.headers.set('Access-Control-Max-Age','3600')
  }
  return out
}}
