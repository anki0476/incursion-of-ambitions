// Each day is a pairwise preference example. Only actions taken during this run are used.
export const worlds=[
  {place:'Library',life:'Scholar',icon:'scholar',color:'#75eaff',jobs:['Final exam','Defend your thesis','Submit a paper','Lab practical'],energy:17,stress:12},
  {place:'Labs',life:'Founder',icon:'builder',color:'#d6a1ff',jobs:['Launch your rover','Field test','Investor demo','Rover upgrade'],energy:21,stress:15},
  {place:'Arena',life:'Competitor',icon:'arena',color:'#ff8273',jobs:['Hackathon finals','Coding duel','Demo day','Qualifier round'],energy:22,stress:16},
  {place:'Food Court',life:'Friend',icon:'heart',color:'#75f6b1',jobs:['Lunch for two','A friend needs you','Birthday lunch','Keep a promise'],energy:12,stress:-16},
  {place:'Studio',life:'Artist',icon:'artist',color:'#ffc56e',jobs:['Gallery opening','Print deadline','River exhibition','Art festival'],energy:16,stress:8},
  {place:'Dorm',life:'Rest',icon:'home',color:'#c2d1ff',jobs:['Take a nap'],energy:-38,stress:-24},
  {place:'Sports Arena',life:'Athlete',icon:'medal',color:'#ffad57',jobs:['Sports day','Team trials','Varsity finals'],energy:19,stress:-7}
]
export const athlete=6,dorm=5
export const ambitions=worlds.map((_,i)=>i).filter(i=>i!==dorm)
export const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
export const alive=health=>health.filter(n=>n>0).length
export function price(i,second){
  const w=worlds[i]
  return {energy:w.energy,stress:w.stress+(second&&i!==5?10:0)}
}

export class Director{
  constructor(rng=Math.random,opening=[3,0]){
    this.opening=opening
    this.rng=rng
    this.weights=worlds.map(()=>0)
    this.shown=this.weights.slice()
    this.first=this.weights.slice()
    this.recent=[]
    this.history=[]
  }
  // Bradley-Terry win probability; learn preference by online logistic gradient ascent.
  preference(a,b){
    return 1/(1+Math.exp(this.weights[b]-this.weights[a]))
  }
  observe(pair,completed,rested){
    if(completed.length){
      const a=completed[0],b=pair.find(i=>i!==a)
      const delta=(1-this.preference(a,b))*.95
      this.weights[a]+=delta
      this.weights[b]-=delta
      this.first[a]++
    }
    this.recent=pair
    this.history.push({pair,completed:[...completed],rested})
  }
  next(health){
    const day=this.history.length
    const candidates=[]
    for(const a of ambitions)for(const b of ambitions){
      if(a>=b)continue
      if(!health[a]||!health[b])continue
      if(this.recent.includes(a)&&this.recent.includes(b))continue
      const conflict=Math.abs(this.preference(a,b)-.5)
      const fresh=+(this.shown[a]===0)+ +(this.shown[b]===0)
      const risk=4-health[a]-health[b]
      const novelty=(this.recent.includes(a)||this.recent.includes(b))?0:1
      const score=conflict*4+fresh*1.6+novelty*.48+risk*.22-.26*(this.shown[a]+this.shown[b])+this.rng()*.9
      candidates.push({pair:[a,b],score})
    }
    const pair=day===0?[...this.opening]:candidates.sort((x,y)=>y.score-x.score)[0].pair
    pair.sort((a,b)=>this.weights[b]-this.weights[a])
    const [a,b]=pair
    const predicted=Math.round(100*this.preference(a,b))
    let insight=pair.includes(4)?'Your gallery opens just as team trials begin.':pair.includes(athlete)?'The team trials clash with your rover launch.':pair.includes(1)&&pair.includes(2)?'Your rover launch and the hackathon finals are both today.':pair.includes(2)?'The hackathon closes just as your paper is due.':pair.includes(3)?'You promised to meet a friend for lunch. Your paper is due in an hour.':'Your exam and your rover launch start at the same time.'
    if(day){
      if(health[b]===1||health[a]===1)insight='One more miss at the '+worlds[health[b]===1?b:a].place.toLowerCase()+' will collapse that reality.'
      else if(this.first[a])insight='You chose the '+worlds[a].place.toLowerCase()+' first '+(this.first[a]===1?'once':this.first[a]+' times')+'. Can you also make it to the '+worlds[b].place.toLowerCase()+'?'
      else insight='Two more versions of you need the same hour.'
    }
    const jobs=worlds.map((w,i)=>w.jobs[(this.shown[i]||0)%w.jobs.length])
    for(let i of pair)this.shown[i]++
    return {pair,insight,jobs,predicted}
  }
  reflection(){
    const wins=this.first.reduce((a,b)=>a+b)
    if(!wins)return 'You never got to choose a first priority.'
    const best=this.first.indexOf(Math.max(...this.first))
    const doubles=this.history.filter(h=>h.completed.length===2).length
    const rests=this.history.filter(h=>h.rested).length
    return 'You chose the '+worlds[best].life+' life first '+this.first[best]+' of '+wins+' times. You saved both sides '+doubles+'× and rested '+rests+'×.'
  }
}
