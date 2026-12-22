import {scope,duration} from 'scope'
import {receiver} from 'radio'
import {worlds} from 'director'

// The live warning uses the actual remaining playable time. The cinematic
// has its own clock and never advances a deadline or awards/loses a diamond.
export function warningFor(week){
 const jump=week.phase==='warp'
 if(!jump&&week.phase!=='work'&&week.phase!=='second')return null
 const left=week.timer+(jump?0:week.reserve*8)
 if(left>(jump?4:10))return null
 return {cue:jump?'closing':'final',seconds:Math.ceil(left),label:jump?'Rift closing':'Incursion warning'}
}
export function monitor(game,sound,reduced){
 const radio=receiver(sound)
 const panel=document.createElement('section')
 panel.id='broadcast';panel.hidden=true;panel.setAttribute('aria-label','Orbital Watch')
 panel.innerHTML='<canvas aria-hidden="true"></canvas><div class="rx-actions"><button class="rx-audio"></button><button class="rx-go"></button><button class="rx-back">Return</button></div><div class="rx-speech" role="status"></div>'
 game.append(panel)
 const [audio,go,back]=panel.querySelectorAll('button')
 const canvas=panel.querySelector('canvas'),speak=panel.querySelector('[role=status]')
 const paint=scope(canvas)
 let pair,day,headline,ready,finish,start,lastFrame=-1,voice='',current='',lastPulse=0
 function soundLabel(){
   audio.textContent=game.querySelector('#audio').dataset.muted==='true'?'Sound off':'Sound on'
 }
 function play(){
   ready=false
   back.hidden=true
   go.textContent='Skip  ›'
   panel.classList.remove('standby')
   start=performance.now()
   lastFrame=-1
   radio.transmit('signal')
 }
 function exit(skip=false){
   if(panel.hidden)return
   radio.cut()
   panel.hidden=true
   for(const el of game.children)if(el!==panel)el.inert=false
   speak.textContent=''
   canvas.width=canvas.height=1
   finish(skip)
 }
 go.onclick=()=>ready?play():exit()
 back.onclick=()=>exit(true)
 audio.onclick=()=>{game.querySelector('#audio').click();soundLabel()}
 function frame(now){
   const t=ready?0:Math.max(0,(now-start)*.001)
   if(t>=duration){exit();return}
   if(lastFrame>=0&&now-lastFrame<1000/(ready?15:42))return
   lastFrame=now
   paint(pair,day,ready?now*.00052:t,reduced.matches,ready,headline)
   const s=ready?'Preview only. Your game will be unchanged.':
     t<1.72?'Incursion warning. '+pair.map(p=>p.name+(p.saved?' stabilized':' at risk')).join('. '):
     t<3.37?(headline||'Two realities are merging.'):'Containment failed.'
   if(voice!==s){speak.textContent=s;voice=s}
 }
 return {
   show(week,standby,done){
     pair=week.pair.map(id=>({id,name:worlds[id].place,saved:week.done.includes(id)}))
     headline=week.observer?.warning
     day=week.dayName;ready=standby;finish=done;current='';lastPulse=0;voice=''
     for(const el of game.children)if(el!==panel)el.inert=true
     panel.hidden=false;panel.classList.toggle('standby',standby)
     back.hidden=!ready;go.textContent='Play warning';lastFrame=-1
     soundLabel()
     if(!ready)play()
     frame(performance.now())
   },
   frame,
   key(k){
     if(k==='m')audio.click()
     else if(k==='escape')exit(ready)
     else if(k===' '||k==='enter'){
       const active=document.activeElement
       if(panel.contains(active)&&active.tagName==='BUTTON')active.click()
       else go.click()
     }
   },
   warn(info){
     const name=info?.cue||''
     if(name!==current){
       if(name)radio.transmit(name)
       else radio.cut()
       current=name;lastPulse=0
     }
     if(info&&info.seconds<=3&&info.seconds!==lastPulse){
       if(info.seconds<=2||name==='final')radio.transmit('tick')
       lastPulse=info.seconds
     }
   },
   silence(){radio.cut();soundLabel()}
 }
}
