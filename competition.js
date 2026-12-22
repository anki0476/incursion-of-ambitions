import {hurdles} from 'venues'
const $=id=>document.getElementById(id)
const directions=['left','middle','right']
export function competition({kind,field,shots,success,miss,feedback,tone}){
 const run=kind==='hurdle',swim=kind==='swim'
 const shot=run?2:swim?3:4
 const count=run?3:swim?8:2
 const commands=run?['Start · Space']:swim?['Left · A','Right · D']:['Left · A','Center · W','Right · D']
 const help=run?'Jump on each green strip.':swim?'Gold cap · Alternate strokes to beat blue.':'Beat the keeper twice. Watch for a lean.'
 const markup='<div id="race"><div class="eventLabel"><strong>'+help+'</strong><span id="score"></span></div><div class="eventActions">'+commands.map((s,n)=>'<button data-play="'+n+'">'+s+'</button>').join('')+'</div><div id="feedback" role="status"></div></div>'
 let n=0,t=0,x=-2.337,jump=0,landing=0,from=0,started=false,lock=false,progress=0,guard=0,aim=0,finish=false
 const buttons=[]
 function update(msg,active=-1){
   $('score').textContent=n+' / '+count
   $('feedback').textContent=msg
   buttons.forEach((button,k)=>button.classList.toggle('ready',k===active))
 }
 function reset(){
   lock=false;t=0;started=false
   if(run){
     x=-2.337;n=0;jump=0
     update('Gold jersey · Start when ready',0)
     buttons[0].textContent='Start · Space'
     field.run(x,0,0)
   }else if(swim){
     n=0;progress=0
     update('Start with your left arm.',0)
     field.swim(0,0,0,0)
   }else{
     // An exponentially weighted frequency model anticipates the next shot.
     guard=shots.every(v=>v===0)?0:shots.indexOf(Math.max(...shots))-1
     field.kick(0,0,guard)
     update('Keeper covers the '+directions[guard+1]+'.')
   }
 }
 function fault(msg){
   tone(124);update(msg+' · '+feedback);miss()
 }
 function act(k){
   if(lock||finish)return
   if(run){
     if(!started){
       started=true;buttons[0].textContent='Jump · Space';update('Wait for green.');tone(640);return
     }
     if(jump||n===3)return
     if(!buttons[0].classList.contains('ready')){fault('Too early');return}
     from=x;landing=hurdles[n]+.314;jump=.001;tone(651);update('Jump!')
   }else if(swim){
     if(n===8)return
     if(k!==n%2){fault('Switch arms');return}
     started=true;tone(k?523:440,0,.13);n++
     update(n===8?'Finish!':n%2?'Right stroke':'Left stroke',n===8?-1:n%2)
   }else{
     lock=true;aim=k-1
     for(let j=0;j<3;j++)shots[j]=.74*shots[j]+ +(j===k)
     tone(258);update('Shot to the '+directions[k]+'.')
   }
 }
 function win(){
   finish=true;t=0;update(run?'All clear!':swim?'First place!':'Two goals!');tone(784)
 }
 return {shot,markup,bind(){
   document.querySelectorAll('[data-play]').forEach((el,k)=>{buttons.push(el);el.onclick=()=>act(k)})
   reset()
 },close:field.reset,key(k){
   if(run){if(k===' '||k==='enter'||k==='arrowup')act(0);return}
   const j=[['a','arrowleft','1'],['w','arrowup','2'],['d','arrowright','3']].findIndex(l=>l.includes(k))
   if(j>=0&&(!swim||j!==1))act(swim?j/2:j)
 },tick(dt){
   if(finish){t+=dt;if(t>.573)success();return}
   if(run){
     if(!started)return
     t+=dt
     if(jump){
       jump=Math.min(1,jump+dt*1.74)
       x=from+jump*(landing-from)
       field.run(x,t,.493*4*jump*(1-jump))
       if(jump===1){jump=0;n++;update(n===3?'Sprint to the line!':'Clear!')}
     }else{
       x+=dt*1.046
       field.run(x,t,0)
       if(n===3){if(x>2.391)win();return}
       const left=hurdles[n]-x
       if(left<.012){
         x=hurdles[n]-1.062
         fault('Clipped the hurdle')
       }else if(left<.661&&!buttons[0].classList.contains('ready'))update('Jump now!',0)
     }
   }else if(swim){
     if(!started)return
     t+=dt
     const old=progress
     progress=Math.min(n/8,progress+dt*.389)
     field.swim(progress,t/5.97,progress*8*Math.PI,(progress-old)/(dt||1))
     if(progress>=1){win();return}
     if(t>5.97){reset();fault('Blue won. Start with A')}
   }else if(lock){
     t+=dt;field.kick(t,aim,guard)
     if(t>.63&&lock===true){
       lock='scored'
       if(aim===guard){fault('Saved');return}
       n++;tone(642);update('Goal!')
       if(n===2){win();return}
     }
     if(t>1.077)reset()
   }
 }}
}
