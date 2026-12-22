import {extraSeconds} from 'observer'
import {worlds,names,Director,price,alive,athlete,dorm} from 'director'
import {desks} from 'reading'
import {counters} from 'canteen'
import {hall,coffee,deck} from 'plaza'
import {clamp} from 'core'
import {playImpact} from 'sound'
import {workbench} from 'hackroom'
import {hack,pitch} from 'arena'
import {wiring,submission} from 'sprint'

import {robotics,portal} from 'labsite'
import {consoleDesk} from 'training'
import {drive} from 'driving'

import {stadium,running,swimming,local} from 'stadium'
import {competition} from 'competition'

import {canvasDesk} from 'atelier'
import {blankPrint} from 'prints'
import {artTask} from 'creation'

import {dormSites} from 'dorm'
import {suiteSites} from 'bedroom'

const glyphs={
  lantern:'M9 6V4a3 3 0 0 1 6 0v2M5 9l3-3h8l3 3H5Zm2 1v8l-2 3h14l-2-3v-8m-10 8h10M12 12v3',
  chart:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
  follow:'M12 2v4m0 12v4M2 12h4m12 0h4M12 4a8 8 0 1 1-.01 0M12 10a2 2 0 1 1-.01 0',
  moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  sun:'M12 7a5 5 0 1 1-.01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  residence:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  meditate:'M4 7 12 3l8 4M3 8h18M6 8v8m12-8v8M2 19q3 2 5 0t5 0 5 0 5 0',
  fire:'M12 2Q9 6 11 9L6 7q-7 14 6 15 13-1 5-16l-1 5Q15 5 12 2ZM12 14q-5 7 0 8 5-1 0-8Z',
  glass:'M3 21V9l9-6 9 6v12H3ZM3 9h18M9 21V9m6 12V9m0 6h6M3 15h6',
  paint:'M9 13 18 3q3-2 3 1L12 16Zm0 0q-5-1-5 4l-2 4q9 1 10-5M6 17l-1 2',
  frame:'M3 4h18v16H3zM3 17l5-6 4 4 3-3 6 6M15 8h1v1h-1z',
  photo:'M3 7h5l2-3h4l2 3h5v13H3ZM12 9a4 4 0 1 1-.01 0',
  medal:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5M12 14v5m-5 2h10',
  hurdle:'M3 21v-9h18v9M4 16h16M6 12l2 4m4-4 2 4m4-4 2 4M3 7l8-4 7 4',
  swim:'M2 16q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0M5 13l7-5-4-4H4m12 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  goal:'M12 2a10 10 0 1 0 .01 0M12 7l5 4-2 6H9l-2-6ZM12 2v5M2 9l5 2m10 0 5-2M9 17l-3 3m9-3 3 3',
  research:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  train:'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  trial:'M5 8h14v10H5ZM12 8V4m-1-1h2M9 12v2m6-2v2M2 13h3m14 0h3M7 18v3m10-3v3',
  launch:'M6 15Q9 4 21 3q-1 11-12 15Zm1-4H4l-2 4h4m7 2v3l-4 2v-4M5 18l-3 3m12-12 1 1',
  hack:'M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16',
  wire:'M5 7h3v10H5zM16 7h3v10h-3zM8 12h8M2 9h3m-3 6h3m14-6h3m-3 6h3',
  ship:'M12 16V3m-5 5 5-5 5 5M4 13v7h16v-7',
  pitch:'M4 5h16v12H4zM12 17v4m-4 0h8M8 13l3-3 3 2 3-4',
  hall:'M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7m-1-1h2M2 20h20',
  dish:'M3 12h18q-1 8-9 8t-9-8M7 8l1-4m4 4 1-4m4 4 1-4',
  coffee:'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a3 3 0 1 1 0 6h-2M7 6l1-3m4 3 1-3',
  friend:'M12 20 4 12Q-1 6 6 4q4-1 6 3 3-5 7-3 6 3 1 8Z',
  library:'M3 8h18L12 3 3 8M2 20h20M4 17h16M6 8v9m4-9v9m4-9v9m4-9v9',
  world:'M9 4a8 8 0 1 0 5-1 8 8 0 0 0-5 1ZM4 12c-6 6-2 9 9 3s12-12 5-9',
  go:'M3 11 21 3 13 21 10 14 3 11ZM10 14l11-11',
  sound:'M4 9h4l5-5v16l-5-5H4zM16 9q3 3 0 6m3-9q6 6 0 12',
  muted:'M4 9h4l5-5v16l-5-5H4zM17 10l5 5m0-5-5 5',
  pause:'M8 5v14M16 5v14',help:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15M12 19v.5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  match:'M10 4a6 6 0 1 0 .1 0M15 15l6 6',
  timing:'M12 4a8 8 0 1 0 .01 0M12 8v5l4 1',
  sequence:'M5 12l4 4L20 5M4 4v16h16v-6',
  exit:'M14 8V3H4v18h10v-5m-4-4h12m-4-4 4 4-4 4',
  rest:'M4 13V4m0 15v-6h16v6m-16-2h16M8 9h9q3 0 3 4'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>'
const byId=id=>document.getElementById(id)
const arrows=['←','↑','↓','→']
export const moveKeys=[['a','arrowleft'],['w','arrowup'],['s','arrowdown'],['d','arrowright']]
const missionKinds=['book','sequence','timing','sequence','timing','rest']
const sayings=['','Power up the quantum gate, then launch. Hit the green zone twice.','Land two perfect shots in the green zone.','Match the rhythm of the conversation.','Catch two strokes in the green zone.','']
export const planetName=i=>i===athlete?worlds[i].place:worlds[i].place+' Planet'
export const gems=hp=>'◆'.repeat(hp)+'◇'.repeat(2-hp)
export function soundKit(){
 let audio,on=true
 function unlock(){if(!on||!window.AudioContext)return;audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
 const tone=(hz=660,delay=0,duration=.32,volume=.05)=>{
   if(!audio||!on)return
   const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
   o.frequency.value=hz
   g.gain.setValueAtTime(.00001,t)
   g.gain.exponentialRampToValueAtTime(volume,t+.018)
   g.gain.exponentialRampToValueAtTime(.00001,t+duration)
   o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration+.01)
 }
 addEventListener('pointerdown',unlock,true)
 addEventListener('keydown',unlock,true)
 return {get receiver(){return on?audio:null},tone,impact:()=>{if(on)playImpact(audio)},toggle(){on=!on;if(on){unlock();tone()}else audio?.suspend();return on},
   chord:(hz=330)=>[1,1.5,2,2.5].forEach((v,i)=>tone(hz*v,.073*i,.5,.043))}
}
export class Week{
 constructor(endless=false){
   const preview=new URLSearchParams(location.search)
   this.director=new Director(Math.random,preview.has('library')?[0,1]:preview.has('food')?[3,0]:preview.has('arena')?[2,0]:preview.has('labs')?[1,2]:preview.has('sports')?[athlete,1]:[4,athlete])
   this.energy=100;this.stress=5;this.score=0;this.health=worlds.map((_,i)=>i===dorm?null:2)
   this.shots=[0,0,0]
   this.found=new Set();this.reserve=0
   this.day=0;this.endless=endless;this.next()
 }
 next(){
   this.day++
   this.observer=null;this.focusBonus=0
   this.dayName=this.endless?'Wave '+this.day:names[this.day-1]
   this.done=[];this.research=new Set();this.sprint=new Set();this.rested=false
   this.artwork=blankPrint();this.show=new Set()
   this.lunch=new Set();this.tray=[];this.flight=new Set();this.pilot=[];this.events=new Set()
   const first=Math.floor(Math.random()*3)
   this.order=[first,(first+1+Math.floor(Math.random()*2))%3]
   this.pairing=this.director.next(this.health)
   this.pair=this.pairing.pair
   this.timer=0;this.phase='explore';this.paid=new Set()
   this.misses=new Set();this.rebates=new Map()
 }
 find(name){
   if(this.found.has(name))return false
   this.found.add(name);this.reserve++
   return true
 }
 extend(){
   if(this.timer>0||this.reserve<1||!['work','second'].includes(this.phase))return false
   this.reserve--
   this.timer=8
   return true
 }
 work(i){return this.pair.includes(i)&&!this.done.includes(i)}
 get other(){return this.pair.find(i=>this.work(i))}
 get exhausted(){return this.energy<=0||this.stress>=100}
 get limit(){return Math.max(36,60-(this.day-1)*2)}
 start(i){
   if(this.phase==='explore'){
     this.focusBonus=this.observer?.target===i?extraSeconds:0
     if(this.observer){this.observer.locked=true;this.observer.pending=false}
     this.phase='work';this.timer=this.limit+this.focusBonus
   }
   if(!this.paid.has(i)){
     const cost=price(i,this.done.length>0)
     this.paid.add(i)
     this.energy=Math.max(0,this.energy-cost.energy)
     this.stress=clamp(this.stress+cost.stress,0,100)
   }
 }
 mistake(i){
   this.misses.add(i)
   this.stress=Math.min(100,this.stress+6)
 }
 complete(i,index){
   if(i===athlete||i>=0&&i<=4){
     const progress=i===athlete?this.events:[this.research,this.flight,this.sprint,this.lunch,this.show][i]
     progress.add(index)
     if(progress.size<3)return false
   }
   if(!this.misses.has(i)){
     const amount=Math.min(6,100-this.energy)
     this.energy+=amount
     this.rebates.set(i,amount)
   }
   this.done.push(i);this.score+=100
   if(this.done.length===1){this.phase='warp';this.timer=8}
   return true
 }
 arrive(i){
   if(this.phase==='warp'&&i===this.other){
     this.phase='second';this.timer=i===1||i===2||i===4||i===athlete?48:i===0||i===3?36:18
   }
 }
 settle(){
   this.phase='report'
   this.missed=this.pair.filter(i=>!this.done.includes(i))
   this.director.observe(this.pair,this.done,this.rested)
   for(const i of this.missed)this.health[i]--
   if(!this.exhausted){
     this.energy=Math.min(100,this.energy+(this.done.length===2?7:16))
     this.stress=clamp(this.stress+(this.done.length===2?-6:this.done.length===1?-15:10),0,100)
   }
   if(!this.missed.length)this.score+=50
   this.won=!this.exhausted&&alive(this.health)>=3
   this.over=!this.won||(!this.endless&&this.day===7)
 }
}
function eventSite(title,kind,object,u,v,high){
 const [x,z]=local(object,u,v)
 return {title,kind,x,z,object,high}
}
export function stations(map,i,week){
 if(map==='dormitory')return dormSites
 if(map==='bedroom')return suiteSites
 if(map==='district')return [
   {title:'Enter studio',kind:'glass',x:hack[0]+2.919,z:hack[1]+2.919,object:[...hack,9.479,6.455,Math.PI/4],high:3.55},
   {title:'Frame print',kind:'frame',x:-.994,z:5.158,object:[0,1.503,4.186,5.675],high:5.958},
   {title:'Take photo',kind:'photo',x:2.074,z:12.96,object:[0,11.928,3.615,1.114],high:3.23}]
 if(map==='painting')return [canvasDesk,{title:'Exit studio',kind:'exit',x:0,z:5.104,high:.4}]
 if(map==='sports')return [
   eventSite('Hurdles','hurdle',running,0,3.826,2.103),
   eventSite('Swim relay','swim',swimming,-5.041,-.495,2.267),
   eventSite('Penalty shootout','goal',stadium,0,6.427,3.862)]
 if(map==='labs')return [
   {title:'Enter AI lab',kind:'research',x:0,z:4.967,object:[0,1.04,5.822,5.976],high:5.85},
   {title:'Test rover',kind:'trial',x:-9.72,z:-8.086,object:robotics,high:3.773},
   {title:'Launch rover',kind:'launch',x:portal[0],z:portal[1]+2.075,object:[0,-16.48,5.43,7.768],high:3.521}]
 if(map==='training')return [consoleDesk,{title:'Exit lab',kind:'exit',x:0,z:5.104,high:.4}]
 if(map==='arena')return [
   {title:'Enter hall',kind:'hack',x:hack[0]+2.919,z:hack[1]+2.919,object:[...hack,9.479,6.455,Math.PI/4],high:3.429},
   {title:'Submit project',kind:'ship',x:-.994,z:5.158,object:[0,1.503,4.186,5.675],high:4.49},
   {title:'Pitch demo',kind:'pitch',x:0,z:-12.157,object:[...pitch,5.916,4.608],high:2.974}]
 if(map==='workshop')return [workbench,{title:'Exit hall',kind:'exit',x:0,z:5.114,high:.406}]
 if(map==='plaza')return [
   {title:'Enter food court',kind:'hall',x:1.27,z:-1.424,object:[...hall,15.762,6.591],high:5.54},
   {title:'Brew coffee',kind:'coffee',x:2.526,z:10.935,object:[...coffee,5.977,5.977],high:5.52},
   {title:'Meet friend',kind:'friend',x:-5.91,z:9.984,object:[...deck,5.168,4.123],high:3.242}]
 if(map==='canteen')return [...counters,{title:'Exit food court',kind:'exit',x:0,z:5.069,high:.36}]
 if(map==='campus')return [{title:'Enter library',kind:'library',x:-1.65,z:2.54,object:[-1.65,-1.589,9.49,4.492],high:4.78}]
 if(map==='room')return desks
 return [{x:0,z:1.13,object:[0,-1.5,5.14,3.368],high:3.495,kind:missionKinds[i],title:i===5?'Rest here':week.pairing.jobs[i]}]
}
export function challenge({place,kind,title,success,miss,feedback,tone,pilot,shots,field,artwork}){
 if(place===4)return artTask({kind,artwork,success,miss,tone,feedback})
 if(place===athlete)return competition({kind,field,shots,success,miss,tone,feedback})
 if(kind==='train'||kind==='trial')return drive({kind,success,miss,feedback,tone,pilot})
 if(kind==='wire')return wiring({success,miss,tone,feedback})
 if(kind==='ship')return submission({success,miss,tone,feedback})
 let hits=0,t=0,last=-1,center=.44+Math.random()*.22,aim=0
 const match=kind==='match',seq=kind==='sequence'||kind==='friend'
 const count=kind==='pitch'?3:seq?(place===1?4:5):2
 const codes=['A14','B26','C38','D51']
 const keys=Array.from({length:count},()=>Math.floor(Math.random()*4))
 if(match)keys[1]=(keys[0]+1+Math.floor(Math.random()*3))%4
 const hint=kind==='pitch'?'Keep your pitch on time. Hit green once for each part of your presentation.':kind==='coffee'?'Pour a cup for each of you. Stop the marker in green twice.':kind==='friend'?'Catch up over lunch. Match your friend’s rhythm with the arrows or WASD.':match?'Pull the two books in catalogue order. Use the spines or keys 1–4.':place===0?(seq?'Send the pages in order with the arrows or WASD.':'Stop the marker in green twice to finish your notes.'):sayings[place]
 const markup='<p>'+hint+'</p>'+(seq||match?
   '<div id="answer"></div><div class="pad">'+(match?codes:arrows).map((a,j)=>'<button data-hit="'+j+'" '+(match?'class="book" style="--c:'+['#894154','#266859','#46639b','#935323'][j]+'"':'')+'>'+a+'</button>').join('')+'</div>':
   '<div id="gauge"><i></i><b></b></div><button class="primary" id="strike">'+(kind==='coffee'?'Pour':'Lock in')+' · Space</button>')+
   '<div id="feedback"></div>'
 function refresh(){
   if(seq||match)byId('answer').innerHTML=keys.map((n,j)=>'<b class="'+(j<hits?'got':j===hits?'next':'')+'">'+(seq?arrows:codes)[n]+'</b>').join('')
   else document.querySelector('#gauge i').style.cssText='left:'+(center-.165)*100+'%;width:33%'
   if(kind==='launch')byId('strike').textContent=(hits?'Launch':'Power up')+' · Space'
   if(kind==='pitch')byId('strike').textContent=['Problem','Live demo','Closing line'][hits]+' · Space'
   byId('feedback').textContent=hits+' / '+count+' complete'
 }
 function hit(n){
   if(!match&&!seq&&t-last<.13)return
   last=t
   const pass=match||seq?n===keys[hits]:Math.abs(aim-center)<=.165
   if(!pass){
     tone(108);byId('feedback').textContent=feedback;miss()
     return
   }
   hits++
   if(hits===count){success();return}
   center=center>.5?.303:.707;tone(445+hits*72);refresh()
 }
 return {markup,bind(){
   refresh()
   document.querySelectorAll('[data-hit]').forEach((el,j)=>el.onclick=()=>hit(j))
   if(byId('strike'))byId('strike').onclick=()=>hit(-1)
 },tick(dt){
   t+=dt
   if(!match&&!seq){
     aim=1-Math.abs(1-(t*.88)%2)
     document.querySelector('#gauge b').style.left='calc('+aim*100+'% - 3px)'
   }
 },key(k){
   if(match&&/^[1-4]$/.test(k))hit(+k-1)
   if(seq){const n=moveKeys.findIndex(l=>l.includes(k));if(n>=0)hit(n)}
   if(!seq&&!match&&(k===' '||k==='enter'))hit(-1)
 }}
}
