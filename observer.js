import {worlds} from 'director'

export const extraSeconds=8
const moments=['the exam paper lands on your desk','the rover rolls onto the test pad','your hackathon team is called onstage','your friend saves you a seat at lunch','the gallery doors open','', 'your teammates line up for trials']
const risks=['Exam','Rover','Pitch','Lunch','Art','','Team']
const name=id=>worlds[id].place
const references=[/study|exam|book|class|library|paper|notes|thesis/i,/launch|rover|robot|lab|sensor/i,/pitch|demo|hackathon|prototype|judge|coder/i,/lunch|seat|meal|friend|café|table|coffee|food/i,/paint|palette|gallery|exhibit|easel|canvas|artwork|mural|brush|studio/i,null,/team|track|practice|meet|sport|relay|trial|race|run|whistle|coach|stadium|hurdle|athlet|swim/i]
const title=s=>s.charAt(0).toUpperCase()+s.slice(1)
function reasonFor(week,target){
  const other=week.pair.find(i=>i!==target)
  if(week.health[target]===1)return 'One more miss at '+name(target)+' costs you this world.'
  if(week.director.first[target]<week.director.first[other])return 'You’ve saved '+name(other)+' first more often. Give the other ambition a head start.'
  return [
    'Leave yourself time to find sources and finish your notes.',
    'Get the rover trained before the field test.',
    'Build the circuit early so you have time to pitch.',
    'Collect lunch before you stop for coffee.',
    'Finish your painting before framing it for the exhibition.',
    '',
    'Clear the hurdles and swim the relay to qualify for the shootout.'
  ][target]
}
function localPlan(week){
  const [a,b]=week.pair,score=i=>week.health[i]*100+week.director.first[i]
  const target=score(a)<=score(b)?a:b
  return {target,source:'Local model',
    dilemma:title(moments[a])+' just as '+moments[b]+'.',
    reason:reasonFor(week,target),
    warning:(risks[a]+' and '+risks[b]+' timelines collide').toUpperCase()}
}
function localRecap(week){
  const {done,missed,over,rested}=week
  if(over)return week.director.reflection()
  if(!done.length)return 'Both deadlines slipped. Start with '+name(missed[0])+' next time, then jump as soon as you finish.'
  if(missed.length)return 'You protected '+name(done[0])+' first. Try collecting a lantern before your next deadline to buy time for both.'
  return 'You saved '+name(done[0])+' and still made it to '+name(done[1])+'. '+(rested?'You also left room for rest.':'Remember you can rest once each day.')
}
export function snapshot(week,kind){
  return {kind,day:week.day,endless:week.endless,over:!!week.over,health:week.health.slice(),
    pair:week.pair.slice(),energy:week.energy,stress:week.stress,first:week.director.first.slice(),
    recent:week.director.history.slice(-7)}
}
// A response belongs to one specific day of one run. It can never interrupt a task.
export function observer(getWeek,paint){
  let controller
  async function request(week,state,kind){
    if(!/^https?:$/.test(location.protocol))return
    controller?.abort()
    const active=new AbortController()
    controller=active
    const timer=setTimeout(()=>active.abort(),11000)
    const reporting=kind==='report'
    const current=()=>getWeek()===week && week.observer===state && (reporting?week.phase==='report':week.phase==='explore'&&!state.locked)
    state.pending=true
    try{
      const reply=await fetch('/api/observer',{method:'POST',headers:{'Content-Type':'application/json'},
        signal:active.signal,body:JSON.stringify(snapshot(week,kind)),redirect:'error'})
      if(!reply.ok)return
      const data=await reply.json()
      if(!current()||data?.model!=='gpt-6-luna')return
      const fields=reporting?['reflection']:['dilemma','warning']
      if(fields.some(k=>typeof data[k]!=='string'||!data[k].trim()||data[k].length>240))return
      if(!reporting&&!week.pair.includes(data.target))return
      if(reporting)state.reflection=data.reflection
      else {
        // Keep the grounded campus scene if a generated line misses either commitment.
        const both=week.pair.every(id=>references[id].test(data.dilemma))
        if(both&&!/diamond|stability|collapse/i.test(data.dilemma))state.dilemma=title(data.dilemma)
        state.target=data.target
        state.reason=reasonFor(week,data.target)
        state.warning=data.warning.toUpperCase()
      }
      state.source='OpenAI · '+data.model.toUpperCase()
    }catch{/* Local play continues even when a connection fails. */}
    finally{
      clearTimeout(timer)
      if(current()){state.pending=false;paint()}
    }
  }
  function begin(){
    const week=getWeek()
    if(!week.observer){
      const state=week.observer=localPlan(week)
      request(week,state,'plan')
    }
    paint()
  }
  function recap(){
    const week=getWeek()
    const state=week.observer={...week.observer,source:'Local model',pending:false,reflection:localRecap(week)}
    request(week,state,'report')
    paint()
  }
  return {begin,recap}
}
