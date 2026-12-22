// Each rover has a different sensor harness. No lane labels reach the autopilot.
function shuffle(){
 const order=[0,1,2]
 for(let j=2;j>0;j--){
   const k=Math.floor(Math.random()*(j+1))
   ;[order[j],order[k]]=[order[k],order[j]]
 }
 return order
}
function readSignal(lane,channels){
 return channels.map(ch=>Math.random()*.26+(ch===lane?.71:0))
}
export function predict(samples,signal){
 let closest=Infinity,steer=-1
 for(const {reading,action} of samples){
   const d=reading.reduce((s,v,i)=>s+(v-signal[i])**2,0)
   if(d<closest){closest=d;steer=action}
 }
 return steer
}
const bot='<svg viewBox="0 0 60 68" aria-hidden="true"><g stroke="#98abce" stroke-width="5"><path d="M16 22L7 10M44 22l9-12M16 44 7 56m37-12 9 12"/><path stroke="#030d22" stroke-width="10" d="M6 7v10m48-10v10M6 49v10m48-10v10"/></g><rect x="12" y="9" width="36" height="49" rx="9" fill="#da783a"/><rect x="12" y="6" width="36" height="46" rx="9" fill="#ffcc52"/><rect x="15" y="4" width="30" height="18" rx="6" fill="#263149"/><path d="M22 12h16" stroke="#68f7ff" stroke-width="5"/><path d="M23 32h14m-14 6h14" stroke="#b36734" stroke-width="3"/></svg>'
const $=id=>document.getElementById(id)
const lanes=['Left','Center','Right']
export function drive({kind,pilot,success,miss,tone,feedback}){
 const demo=kind==='train',samples=[],order=shuffle(),channels=demo?shuffle():pilot.channels
 let hits=0,reading,goal,progress=0,lock=0,aligned=false
 const help=demo?'Teach the rover to follow the cyan diamond. Pick its lane with A, W or D.':'Your rover steers using your three examples. Brake when the diamond reaches the green band.'
 const markup='<p>'+help+'</p><div id="runway">'+
    '<div id="gateRow">'+lanes.map(()=>'<i></i>').join('')+'</div>'+
    (demo?'':'<div class="stopLine"></div>')+'<div id="rover">'+bot+'</div></div>'+
    (demo?'<div class="steer">'+lanes.map((label,n)=>'<button data-lane="'+n+'">'+label+' · '+'AWD'[n]+'</button>').join('')+'</div>':'<button id="brake">Brake · Space</button>')+
    '<div id="feedback" role="status"></div>'
 function position(n,p){
   $('rover').style.left=(n+.5)*100/3+'%'
   $('rover').style.top=p+'%'
 }
 function reset(){
   progress=0;aligned=false;goal=order[hits]
   reading=readSignal(goal,channels)
   const row=$('gateRow')
   row.style.top='18%'
   ;[...row.children].forEach((el,j)=>{
     el.classList.toggle('beacon',j===goal)
     el.textContent=j===goal?'◆':''
     el.setAttribute('aria-label',lanes[j]+(j===goal?' beacon':' barrier'))
   })
   $('feedback').textContent=hits+' / 3 '+(demo?'examples recorded':'stops complete')
   if(!demo)$('brake').classList.remove('aligned')
   position(demo?1:predict(pilot,reading),demo?78:84)
 }
 function act(lane){
   if(lock>0)return
   if(demo?lane!==goal:!aligned){
     tone(108);$('feedback').textContent=feedback+(demo?' Follow ◆.':' Wait for green.')
     miss();return
   }
   if(demo)samples.push({action:lane,reading})
   position(goal,demo?18:75);tone(423+hits*106);hits++;lock=.36
   $('feedback').textContent=demo?'Example recorded':'Good stop'
 }
 return {markup,bind(){
   reset()
   if(demo)document.querySelectorAll('[data-lane]').forEach((el,j)=>el.onclick=()=>act(j))
   else $('brake').onclick=()=>act()
 },tick(dt){
   if(lock>0){
     lock-=dt
     if(lock<=0){
       if(hits<3)reset()
       else{
         if(demo){pilot.splice(0,pilot.length,...samples);pilot.channels=channels}
         success()
       }
     }
   }else if(!demo){
     progress=(progress+dt*.474)%1
     const y=7+progress*99
     $('gateRow').style.top=y+'%'
     aligned=y>=49&&y<=72
     $('brake').classList.toggle('aligned',aligned)
   }
 },key(k){
   if(!demo){if(k===' '||k==='enter')act();return}
   const n=[['a','arrowleft','1'],['w','arrowup','2'],['d','arrowright','3']].findIndex(keys=>keys.includes(k))
   if(n>=0)act(n)
 }}
}
