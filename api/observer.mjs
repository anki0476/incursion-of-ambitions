// Server only. Accept bounded game events, never chat messages, URLs or a model name.
import {createHash} from 'node:crypto'
const names=['Library','Labs','Arena','Food Court','Studio',null,'Sports Arena']
const work=['study for an exam','launch a rover','pitch a hackathon project','meet a friend for lunch','exhibit a painting',null,'compete in team trials']
const model='gpt-6-luna'
const valid=i=>Number.isInteger(i)&&!!names[i]
const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi
const array=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test)
const pair=a=>array(a,2,valid)&&a[0]!==a[1]
function requireValid(ok){if(!ok)throw Error('invalid')}
export function facts(s){
  requireValid(s&&['plan','report'].includes(s.kind)&&int(s.day,1,99999)&&pair(s.pair))
  requireValid(int(s.energy,0,100)&&int(s.stress,0,100)&&typeof s.endless==='boolean'&&typeof s.over==='boolean')
  requireValid(array(s.health,7,(v,i)=>i===5?v===null:int(v,0,2))&&array(s.first,7,v=>int(v,0,s.day)))
  requireValid(Array.isArray(s.recent)&&s.recent.length<=7)
  const history=s.recent.map(row=>{
    requireValid(row&&pair(row.pair)&&typeof row.rested==='boolean'&&Array.isArray(row.completed)&&row.completed.length<=2)
    requireValid(row.completed.every(id=>row.pair.includes(id))&&new Set(row.completed).size===row.completed.length)
    return {deadlines:row.pair.map(i=>names[i]),savedInOrder:row.completed.map(i=>names[i]),rested:row.rested}
  })
  if(s.kind==='report')requireValid(history.length>0)
  return {
    mode:s.endless?'endless':'seven days',day:s.day,final:s.over,
    energy:s.energy,stress:s.stress,
    deadlines:s.pair.map(i=>({planet:names[i],task:work[i],diamonds:s.health[i],timesSavedFirst:s.first[i]})),
    recentDaysOldestFirst:history
  }
}
const planPrompt=`You are The Observer in Incursion of Ambitions, a student juggling real commitments.
Pick one of today's two planets to offer an extra eight seconds if the player starts there. Prefer a planet with diamonds=1 over one with diamonds=2. For equal stability, favor the less often protected side. When both are equally stable and equally preferred, use the characters' circumstances to choose. Both can be saved.
Write directly to the player, vivid, grounded, specific, economical everyday English.
dilemma: a vivid complete sentence in second person with two concrete actions happening simultaneously. Under 95 characters. Example for a different pair: Your lab partner fires up the rover just as your friend pulls out a chair at lunch. No stats or scores.
warning: a dramatic 3 to 6 word collision headline linking these two settings, under 40 characters. It must work even if either side was saved. No result claims.
Never discuss game stats, diamonds, stability or outcomes. No invented mechanics, numbers, quotes, headings or markup. No advice to sacrifice a goal.`
const recapPrompt=`You are The Observer in Incursion of Ambitions. The last entry in recentDaysOldestFirst is the day just finished. A planet not in savedInOrder was missed, zero diamonds means collapsed. A day with no saves reveals no first preference. Never blame or diagnose the player.
Start with what happened to these two deadlines, then suggest one useful move for next time. If neither was saved, acknowledge both were missed. A saved planet may still have low stability. Do not claim a task began unless completed. Do not predict the next deadlines. If final is true, look back over the run. Otherwise look at this day. Rest restores energy once a day, a lantern buys time, doing tasks with no mistakes restores energy. Never invent events or numbers. Address the player as you in natural English. At most two brief sentences under 175 characters total. No headings or markup.`
const str={type:'string'}
function request(kind,input){
  const planning=kind==='plan'
  const properties=planning?{target:{type:'string',enum:input.deadlines.map(d=>d.planet)},dilemma:str,warning:str}:{reflection:str}
  return {model,store:false,reasoning_effort:'none',max_completion_tokens:512,
    messages:[{role:'system',content:planning?planPrompt:recapPrompt},{role:'user',content:JSON.stringify(input)}],
    response_format:{type:'json_schema',json_schema:{name:'observer_'+kind,strict:true,
      schema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}}}}
}
function message(value,max){
  if(typeof value!=='string'||/[<>]/.test(value))throw Error('format')
  const v=value.replace(/\s+/g,' ').trim()
  if(!v||v.length>max)throw Error('format')
  return v
}
export async function generate(kind,input,key,send=fetch){
  let result
  try{
    result=await send('https://api.openai.com/v1/chat/completions',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(9500),
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
      body:JSON.stringify(request(kind,input))
    })
  }catch(e){throw Error(e.name==='TimeoutError'?'timeout':'network')}
  if(!result.ok){
    const code=await result.json().then(data=>data.error?.code).catch(()=>null)
    throw Error(code==='insufficient_quota'?'quota':result.status===401?'auth':result.status===429?'busy':'upstream-'+result.status)
  }
  let data
  try{data=JSON.parse((await result.json()).choices[0].message.content)}
  catch{throw Error('format')}
  if(!data)throw Error('format')
  if(kind==='report')return {model,reflection:message(data.reflection,240)}
  const target=names.indexOf(data.target)
  if(!valid(target)||!input.deadlines.some(d=>d.planet===data.target))throw Error('format')
  return {model,target,dilemma:message(data.dilemma,135),warning:message(data.warning,54)}
}

// Bounded per-instance cache, request coalescing, and a spend guard for demos.
const cache=new Map(),pending=new Map(),clients=new Map()
let hour=0,calls=0
function budget(ip,now){
  if(now-hour>=3600000){hour=now;calls=0;clients.clear()}
  if(calls>=180||pending.size>=5)return false
  const recent=(clients.get(ip)||[]).filter(t=>now-t<60000)
  if(recent.length>=14)return false
  clients.set(ip,[...recent,now]);calls++
  return true
}
async function read(req){
  if(Number(req.headers['content-length'])>4096)throw Error('invalid')
  if(req.body!==undefined){
    if(typeof req.body==='object'&&!Buffer.isBuffer(req.body))return req.body
    return JSON.parse(String(req.body))
  }
  let text=''
  for await(const chunk of req){
    text+=chunk
    if(text.length>4096)throw Error('invalid')
  }
  return JSON.parse(text)
}
export default async function observer(req,res){
  function reply(status,body){
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(JSON.stringify(body))
  }
  if(req.method!=='POST')return reply(405,{error:'post_only'})
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(415,{error:'json_only'})
  const origin=req.headers.origin
  if((origin&&origin!=='https://'+req.headers.host&&origin!=='http://'+req.headers.host)||
      (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return reply(403,{error:'origin'})
  const key=process.env.OPENAI_API_KEY?.trim()
  if(!key)return reply(503,{error:'offline'})
  let kind,input
  try{
    const data=await read(req)
    input=facts(data);kind=data.kind
  }catch{return reply(400,{error:'invalid'})}
  const id=createHash('sha256').update(JSON.stringify([kind,input])).digest('hex')
  const now=Date.now(),hit=cache.get(id)
  if(hit&&now<hit.until)return reply(200,hit.value)
  if(!pending.has(id)){
    if(!budget(req.socket?.remoteAddress||'local',now))return reply(429,{error:'busy'})
    const promise=generate(kind,input,key).then(value=>{
      if(cache.size>=96)cache.delete(cache.keys().next().value)
      cache.set(id,{value,until:Date.now()+900000})
      return value
    }).finally(()=>pending.delete(id))
    pending.set(id,promise)
  }
  try{return reply(200,await pending.get(id))}
  catch(e){
    const reason=/^(auth|quota|busy|network|timeout|format|upstream-\d{3})$/.test(e.message)?e.message:'unavailable'
    return reply(503,{error:reason})
  }
}

