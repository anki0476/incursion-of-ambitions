import {wayfinding} from 'guideposts'
import {observer,extraSeconds} from 'observer'
import {frontPanel} from 'menu'
import {lightning,phase,crossing,landing} from 'lightning'
import {approach,aftermath,impactCamera} from 'orbit'
import * as T from 'three'
import {dormSpawn} from 'dorm'
import {exhibit} from 'prints'
import {settings} from 'scene'
import {meals} from 'canteen'
import {skyColors} from 'planets'
import {worlds,price,alive,ambitions,athlete,dorm} from 'director'
import {Week,stations,soundKit,icon,challenge,moveKeys,planetName,gems} from 'missions'
import {pick,screen,route,walkable,locationY} from 'walk'
import {traveler} from 'traveler'
import {clamp} from 'core'
import {monitor,warningFor} from 'signal'
import {chase} from 'chase'
import {sites} from 'trails'

const outside={0:'campus',1:'labs',2:'arena',3:'plaza',4:'district',[dorm]:'dormitory',[athlete]:'sports'}
const campuses=Object.values(outside)
const rooms=['room','training','workshop','canteen','painting','bedroom']
const titles=['Reading Room','Rover Lab','Hackathon Hall','Dining Hall','Painting Studio','Dorm Room']
const $=s=>document.getElementById(s)
const vector=(...p)=>new T.Vector3(...p)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const buttons=(...actions)=>'<div class="choices">'+actions.map(([label,cls=''])=>'<button class="'+cls+'">'+label+'</button>').join('')+'</div>'

export function start({renderer,camera,world,art,render,light,status}){
 const game=$('game'),canvas=renderer.domElement,sound=soundKit()
 const keys=new Set(),target=vector(),angle=vector()
 const view=chase(renderer,camera,angle,target)
 const query=new URLSearchParams(location.search)
 const nightMap=()=>map==='dormitory'||map==='labs'
 const outdoors=()=>!!sites[map]&&!task?.shot
 const following=()=>outdoors()&&follow
 let follow=!query.has('overview'),scout=false,turning=null,tracking=false
 let lighting=query.has('day')?false:query.has('night')?true:null
 let quality=1,slow=0,fast=0,lastShadow=-1
 const scale=()=>Math.min(1.5,1920/innerWidth,1152/innerHeight,Math.sqrt(1850000/(innerWidth*innerHeight)))*quality
 // Only measure continuous play. Pauses, map loads and idle frames are not GPU samples.
 function adapt(ms){
   if(soft||mode||transition||!moving||ms>150||ms<=0){slow=fast=0;return}
   slow=ms>29?slow+ms:Math.max(0,slow-2*ms)
   fast=ms<19?fast+ms:Math.max(0,fast-4*ms)
   const next=slow>950?Math.max(.625,quality-.125):fast>6500?Math.min(1,quality+.125):quality
   if(next!==quality){quality=next;renderer.setPixelRatio(scale());dirty=true;slow=fast=0}
 }
 let week=new Week(),map='campus',i=0,points=[],pos=[-1.65,8.594],path=[],destination
 let moving=false,mode='',task=null,paused=false,transition=null,age=0,hit=false
 let dirty=true,elapsed=0,last=0,drew=-1,zoom=1,toastID,lastMessage='',near=-1
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const soft=ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 document.body.classList.add('playing')
 game.innerHTML=`
 <header class="bar">
   <div id="titlePlate" class="panel"><div class="seal"></div><div><small id="eyebrow"></small><h1></h1></div></div>
   <div class="tools"><div id="meters" class="panel"><span>Energy</span><i role="meter" aria-label="Energy"></i><b></b><span>Stress</span><i role="meter" aria-label="Stress"></i><b></b></div>
   <button class="tool" id="audio" aria-label="Sound" title="Sound · M">${icon('sound')}</button>
   <button class="tool" id="help" aria-label="Help" title="How to play · H">${icon('help')}</button>
   <button class="tool" id="pause" aria-label="Pause" title="Pause · Esc">${icon('pause')}</button></div>
 </header>
 <div id="hudTime" class="panel" hidden></div>
 <div id="compass">
   <button class="tool" id="view" aria-label="Switch camera" title="Switch camera · C"></button>
   <button class="tool" id="light" aria-label="Switch lighting" title="Switch lighting · N"></button>
   <button class="panel" id="trail" title="Find a lantern · L" aria-label="Find a lantern">${icon('lantern')}<span></span></button>
 </div>
 <div id="bearing" hidden>${icon('go')}<b></b></div>
 <div id="pins"></div><div id="toast" role="status" class="panel" hidden></div>
 <footer><button id="instruction" class="panel"></button><div class="actions">
 <button id="endDay" hidden>End day</button><button id="warp">${icon('world')} Teleport</button></div></footer>
 <div id="keys" class="panel"><kbd>WASD</kbd> Move <kbd>Shift</kbd> Sprint <kbd>Drag</kbd> Orbit <kbd>C</kbd> Map <kbd>L</kbd> Lantern</div>
 <div id="popup" hidden></div><div id="transit" hidden></div>`
 const hero=traveler(world),popup=$('popup')
 const jump=lightning(world,camera,hero,view)
 const receiver=monitor(game,sound,reduced)
 const title=frontPanel({
   sound,renderer,world,render,art,hero,light,quiet:reduced,
   settings:()=>[
     ['Sound',$('audio').dataset.muted==='true'?'Off':'On',()=>$('audio').click()],
     ['Camera',follow?'Follow':'Overview',()=>{follow=!follow}],
     ['Lighting',lighting===null?'Auto':lighting?'Night':'Day',()=>{lighting=lighting===null?false:lighting?null:true}]
   ],
   enter(endless,resume){
     close()
     if(resume){
       art.show(map);frameCamera();refresh()
     }else{
       week=new Week(endless)
       switchMap('out',dorm)
     }
     resize();animate(0);last=performance.now()
   }
 })
 const eye='<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="6.5" transform="rotate(-28 16 16)"/><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="3" fill="currentColor"/></svg>'
 const observerButton=document.createElement('button')
 observerButton.id='observer'
 observerButton.title='The Observer · O'
 observerButton.innerHTML=eye+'<div><small>The Observer</small><b></b></div>'
 game.append(observerButton)
 const advisor=observer(()=>week,paintObserver)
 const navigation=wayfinding(game,camera,go)
 observerButton.onclick=()=>{if(!mode&&!transition)briefing()}
 function paintObserver(){
   const s=week.observer
   if(!s)return
   const focus=worlds[s.target].place
   const brand=s.pending?'Connecting…':s.source
   const suggested='Start at '+focus+' · +'+extraSeconds+'s'
   observerButton.hidden=week.phase!=='explore'||!outdoors()
   observerButton.querySelector('b').textContent=s.pending?'Receiving…':suggested
   observerButton.dataset.live=String(s.source.startsWith('OpenAI'))
   const set=(selector,value)=>{const el=popup.querySelector(selector);if(el)el.textContent=value}
   set('[data-source]',brand)
   set('[data-dilemma]',s.dilemma)
   set('[data-reason]',s.reason)
   set('[data-priority]',suggested)
   set('[data-recap]',s.reflection)
   set('[data-alert]',s.warning)
   set('[data-bonus]','Begin at '+focus+' for '+(week.limit+extraSeconds)+'s on the clock. The other route gives you '+week.limit+'s.')
   popup.querySelectorAll('.planet').forEach(button=>button.classList.toggle('focusWorld',week.phase==='explore'&&Number(button.dataset.planet)===s.target))
 }
 function briefing(){
   const s=week.observer
   if(week.phase!=='explore'||!s)return
   const [a,b]=week.pair
   const forecast=week.pairing.predicted
   const pattern=forecast>50?'Based on previous rescues, the local model gives '+worlds[a].place+' a '+forecast+'% chance of being saved first.':'The local model rates both priorities equally.'
   const body='<div class="dispatch"><small>'+eye+' <span data-source></span></small><strong data-dilemma></strong>'+
     '<b data-priority></b><div data-reason></div><p data-bonus></p></div>'+
     '<div class="prediction"><small>First rescue forecast</small><div class="between"><span>'+worlds[a].place+' '+forecast+'%</span><span>'+(100-forecast)+'% '+worlds[b].place+'</span></div>'+
     '<div class="splitBar"><i style="width:'+forecast+'%"></i></div><p>'+pattern+'</p></div>'
   modal('observer','The Observer',body,[['Planet map','primary',()=>atlas()],['Back','',close]])
   paintObserver()
 }
 let rehearsal=null
 function toast(text,ms=1900){
   clearTimeout(toastID);$('toast').hidden=!text;$('toast').textContent=text
   if(text)toastID=setTimeout(()=>$('toast').hidden=true,ms)
 }
 function modal(type,title,body,actions=[],wide=false){
   toast('');keys.clear();mode=type;popup.hidden=false
   popup.innerHTML='<section class="panel'+(wide?' wide':'')+'" role="dialog" aria-modal="true" aria-label="'+title+'"><div class="between"><small>'+week.dayName+' · '+week.score+' pts</small><span id="count"></span></div><h2>'+title+'</h2>'+body+buttons(...actions)+'</section>'
   popup.querySelectorAll('.choices button').forEach((el,n)=>el.onclick=actions[n][2])
 }
 function close(){
   const restore=task?.shot
   task?.close?.()
   mode='';task=null;paused=false;popup.hidden=true;popup.innerHTML='';keys.clear()
   if(restore){frameCamera();refresh()}
 }
 function report(){
   const {done,over,won,missed,health,score}=week
   const title=over?(!won?week.exhausted?'Burnout':'Worlds collapsed':'Week complete'):(missed.length?'Incursion':'Both lives saved')
   const rows=week.pair.map(j=>'<div class="between result"><span>'+worlds[j].life+' · '+worlds[j].place+'</span><span style="color:'+worlds[j].color+'">'+(done.includes(j)?'Saved':health[j]?'Missed':'Collapsed')+' '+gems(health[j])+'</span></div>').join('')
   let message=missed.length?'Each missed deadline cost one stability diamond.':'Both deadlines met. You earned a 50-point bonus.'
   const refund=[...week.rebates.values()].reduce((a,b)=>a+b,0)
   if(refund)message+=' Perfect work restored '+refund+' energy.'
   if(week.focusBonus)message+=' Observer bonus · +'+week.focusBonus+'s.'
   const goNext=()=>{
     if(over)week=new Week(week.endless)
     else week.next()
     close();switchMap(week.pair[0]?'out':'campus',week.pair[0]);toast(week.pairing.insight,3200)
   }
   const actions=[[over?'Play again':'Continue','primary',goNext],['Review planets','',()=>atlas(true)]]
   modal('report',title,'<p>'+message+'</p>'+rows+'<p>'+alive(health)+' of '+ambitions.length+' lives intact · '+score+' pts<br>Energy '+week.energy+'% · Stress '+week.stress+'%</p><aside class="dispatch"><small>'+eye+' The Observer <span data-source></span></small><div data-recap></div></aside>',actions)
   paintObserver()
 }
 function settle(){
   if(week.phase==='report')return
   close();toast('');path=[];destination=null
   week.settle()
   advisor.recap()
   if(!week.missed.length){sound.chord(495);report();return}
   signal()
 }
 function returnFromTest(){
   const saved=rehearsal
   rehearsal=null;mode='';age=0;hit=false
   switchMap(saved.map,saved.i);pos=saved.pos;frameCamera();refresh()
   toast('Simulation complete · No stability lost')
 }
 function signal(demo=false,ready=false){
   if(demo)rehearsal={map,i,pos:[...pos]}
   keys.clear();toast('');path=[];destination=null;transition=null;turning=null;paused=false
   $('transit').hidden=true
   receiver.warn(null)
   game.classList.remove('pressure')
   mode='signal'
   receiver.show(week,ready,cancel=>{
     if(cancel&&rehearsal){returnFromTest();return}
     impact()
   })
 }
 function impact(){
   age=reduced.matches?aftermath-1.65:-approach;hit=false
   map='impact';mode='impact';points=[];scout=false;turning=null
   $('pins').innerHTML=''
   $('routeArrow').hidden=true
   game.querySelector('.bar').hidden=true
   art.show('impact')
   frameCamera();meters()
   $('instruction').innerHTML=icon('world')+'<div>Incursion<span>'+week.pair.map(j=>worlds[j].place).join(' × ')+(rehearsal?' · Simulation':' · Missed deadline')+'</span></div>'
   $('warp').hidden=true;$('endDay').hidden=true
   $('hudTime').hidden=true
   if(!reduced.matches){
     sound.tone(73,0,2.42,.09)
     sound.tone(61,.91,1.58,.089)
     sound.tone(91,1.73,.79,.052)
   }
 }
 function endDay(){
   if(mode||transition||week.phase==='report')return
   paused=true
   modal('end','End the day?', '<p>'+week.pair.filter(j=>week.work(j)).map(j=>worlds[j].place).join(' and ')+' will lose one stability diamond. The planets will collide.</p><aside class="dispatch"><small>'+eye+' The Observer <span data-source></span></small><div data-alert></div></aside>',[['Keep playing','primary',close],['End day','',settle]])
   paintObserver()
 }
 function restart(endless){
   week=new Week(endless);close();switchMap(week.pair[0]?'out':'campus',week.pair[0])
 }
 function pause(){
   if(title.active||mode==='signal'||mode==='report'||mode==='review'||transition||mode==='impact'||mode==='pause'||mode==='help')return
   receiver.silence();paused=true;keys.clear()
   const prior=mode,oldNodes=[...popup.childNodes],resume=()=>{
     popup.replaceChildren(...oldNodes);mode=prior;paused=prior==='end';popup.hidden=!prior;keys.clear()
   }
   const menu=()=>modal('pause','Paused','<p>'+week.dayName+' · '+alive(week.health)+'/'+ambitions.length+' lives · '+week.score+' pts</p>',[
     ['Resume','primary',resume],['How to play','',()=>help(menu)],
     ...(!prior&&week.phase==='explore'?[['Preview incursion','',()=>{close();signal(true)}]]:[]),
     ['Restart week','',()=>restart(false)],['Endless run','',()=>restart(true)],
     ...(!prior?[['Title screen','',()=>{close();keys.clear();paused=true;mode='title';view.reset();title.open(true)}]]:[]) ])
   menu()
 }
 function help(back=close){
   paused=true
   modal('help','How to play','<p>Keep three of your six ambitions alive through Sunday. Each day brings two deadlines. The director learns which life you protect first.</p><p><b>The Observer</b> · Press O or tap the orbit symbol for a daily dilemma. Start a task on its suggested planet to earn eight extra seconds for the first deadline. The forecast learns from the order you actually save worlds.</p><p><b>Explore</b> by tapping the arrow above you or a label at a building. The arrow follows the path around obstacles. A label with a side arrow points to an off-screen stop. WASD and arrows move, Space or E interacts. Hold Shift to run. Drag to orbit and scroll to zoom. C switches to the full map. N changes the light.</p><p><b>Incursion warning</b> · The final ten seconds of a deadline include your lantern reserve. If the rift is closing, jump with J. Once the broadcast fills the screen the loss is locked in. Space skips to the collision.</p><p><b>Lanterns</b> · Press L or tap the lantern to track a hidden light. Follow the compass, or tap the clue to walk there. Each planet has one per run. Each light automatically buys 8 seconds when a work deadline expires. The rift still closes in 8 seconds.</p><p><b>Studio</b> · Enter the glass studio. Choose a palette and place the sun and sailboat. Rotate the six print tiles at the gallery, then take a photo at the river when the camera centers.</p><p><b>Sports Arena</b> · Clear three hurdles and swim the relay in either order. Then score twice in the stadium. The goalkeeper remembers where you shoot.</p><p><b>Labs</b> · Teach your rover to follow cyan beacons in AI Research. Take it to Robotics for a brake test and launch through the Quantum gate.</p><p><b>Hackathon</b> · Enter the glass hall and connect the circuit. Submit the playable link, public repo and video at the conference center, then time your pitch at the outdoor stage.</p><p><b>Lunch</b> with a friend takes three steps. Collect two dishes in order inside the hall, pour coffee at the café, then meet by the river.</p><p><b>Study</b> by completing the three stations in any order. The first task starts the clock. Each mistake adds 6 stress. Finish all three tasks on any deadline planet without a miss to recover up to 6 energy.</p><p><b>Teleport</b> with T or the planet menu. After one rescue, press J or the gold button within 8 seconds to reach the other deadline. Losing both diamonds collapses a planet.</p><p><b>Dorm</b> · Take a nap in Maple Hall, meditate at the pavilion or sit by the fire. All three share one rest per day for up to 38 energy and 24 less stress. The deadline keeps running. Zero energy or 100 stress ends the run.</p>',[['Got it','primary',back]])
 }
 function opener(){
   return map==='dormitory'&&week.phase==='explore'&&week.day===1&&!week.rested&&near<0
 }
 function atlas(review=false){
   const planning=week.phase==='explore'&&!review
   const plan=planning?'<div class="plan"><strong><span data-priority></span><small data-source></small></strong><span data-dilemma></span></div>':''
   const body=plan+'<p>'+(review?'Stability after today’s decisions.':week.phase==='warp'?'Reach the other deadline before the rift closes.':'Lanterns · '+week.found.size+'/7 &nbsp; · &nbsp; Time in reserve · '+(week.reserve*8)+'s')+'</p><div class="systems">'+[...ambitions,dorm].map(j=>{
     const w=worlds[j]
     const home=j===i,rest=j===5,due=week.work(j),collapsed=week.health[j]===0
     const cost=price(j,week.done.length>0)
     const bill=due&&!week.paid.has(j)?'<em class="'+(week.energy<=cost.energy||week.stress+cost.stress>=100?'danger':'')+'">−'+cost.energy+' energy · '+(cost.stress>0?'+':'')+cost.stress+' stress</em>':''
     const state=rest?(week.rested?'Rested':'Rest +38'):collapsed?'Collapsed':week.done.includes(j)?'Saved':due?week.pairing.jobs[j]:'Practice'
     return '<button class="planet'+(due?' due':'')+'" data-planet="'+j+'" '+(review||collapsed?'disabled':'')+'><i class="orb" style="--c:'+w.color+'"></i><strong>'+w.place+(week.found.has(outside[j])?icon('lantern'):'')+'</strong><span>'+w.life+' '+(rest?'':gems(week.health[j]))+'</span><small>'+(home&&!review?'Here · ':'')+state+'</small>'+(review?'':bill)+'</button>'
   }).join('')+'</div>'
   const options=[[review?'Back':'Cancel','',review?report:close]]
   if(planning)options.unshift(['The Observer','',briefing])
   modal(review?'review':'atlas',planning?'Choose a deadline':'Planet map',body,options,true)
   paintObserver()
   popup.querySelectorAll('[data-planet]').forEach(el=>el.onclick=()=>warpTo(+el.dataset.planet))
 }
 function warpTo(j){
   if(j===undefined||week.health[j]===0||week.phase==='report')return
   close()
   if(j===i){week.arrive(j);refresh();return}
   if(week.phase==='warp'&&j===week.other)week.arrive(j)
   travel(j===0?'campus':'out',j)
 }
 function travel(name,j){
   if(transition)return
   const electric=i!==j&&!reduced.matches
   toast('')
   if(!electric)sound.chord(name==='room'?293:392)
   game.classList.toggle('jumping',electric)
   keys.clear();path=[];destination=null
   transition={name,j,t:0,switched:false,electric}
   $('transit').hidden=reduced.matches
 }
 function switchMap(name,j){
   map=name==='out'?(outside[j]??String(j)):name;i=j;zoom=1
   if(i===4||i===dorm)exhibit(week.artwork)
   pos=map==='dormitory'?[...dormSpawn]:map==='district'?[-5.533,7.461]:map==='sports'?[-3.128,9.316]:map==='labs'?[0,10.834]:map==='arena'?[0,8.254]:map==='workshop'?[0,3.649]:map==='plaza'?[-4.079,4.367]:map==='campus'?[-1.65,8.594]:rooms.includes(map)?[0,3.49]:[0,4.225]
   path=[];destination=null;near=-1;turning=null;scout=false;moving=false
   art.show(map)
   view.attach(art.surface(map),map)
   frameCamera();refresh()
 }
 function frameCamera(){
   const aspect=innerWidth/innerHeight
   const campus=campuses.includes(map),room=rooms.includes(map),impact=map==='impact'
   const views=i===athlete?settings.sportViews:[settings.views,settings.labViews,settings.arenaViews,settings.foodViews,settings.artistViews,settings.dormViews][i]
   let [eye,aim,fov,min]=campus?views[0].camera:room?views[6].camera:impact?[[0,9,24],[0,.48,0],33,1.52]:[[-8,13.8,19.7],[0,.45,0],32,1.21]
   if(campus&&views[0].portrait&&aspect<1.15){
     [eye,aim,fov,min]=views[0].portrait
   }else if(campus&&aspect<1.15){
     eye=[-50,49,50];aim=[-1.64,.46,1.955];fov=13.9;min=.824
   }
   if(room&&aspect<.93){
     eye=[-12,27,20];aim=[0,1.36,-.06];fov=27.22;min=1.253
   }
   if(task?.shot){
     ;[eye,aim,fov,min]=views[task.shot].camera
     if(innerHeight<480)aim=[aim[0],aim[1]-.274,aim[2]]
     if(aspect<.8&&i===athlete){
       min=task.shot===2?1.249:task.shot===3?1.427:1.034
     }
   }
   game.classList.toggle('following',following())
   $('compass').hidden=!outdoors()
   $('bearing').hidden=!outdoors()||!scout
   const night=lighting??nightMap()
   $('view').innerHTML=icon(follow?'chart':'follow')
   $('view').title=(follow?'Bird’s-eye view':'Follow player')+' · C'
   $('light').innerHTML=icon(night?'sun':'moon')
   $('light').title=(night?'Daylight':'Nightfall')+' · N'
   tracking=false
   view.reset()
   target.set(...aim)
   if(campus&&zoom>1.06){
     target.x+=(pos[0]-target.x)*.65
     target.z+=(pos[1]-target.z)*.65
   }
   angle.set(...eye).sub(vector(...aim))
   const adjustment=Math.max(1,min/aspect)
   camera.position.copy(target).add(angle)
   camera.aspect=aspect;camera.fov=Math.min(88,360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)*adjustment/zoom))
   camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   if(following())view.aim(map,pos,zoom)
   light(campus?(night?1:.04):impact?1:map==='bedroom'?.612:map==='training'?.84:room?.09:.45)
   if(!campus)world.background.set(room?0x232039:impact?0x201634:skyColors[i])
   renderer.shadowMap.needsUpdate=true;dirty=true
 }
 function resize(){
   renderer.setPixelRatio(soft?Math.min(.85,1024/innerWidth):scale())
   renderer.setSize(innerWidth,innerHeight)
   camera.aspect=innerWidth/innerHeight
   if(title.active){title.frame(performance.now(),true);return}
   frameCamera();placePins()
 }
 function pinDone(n){
   if(i===4)return points[n]?.kind!=='exit'&&week.show.has(n)
   if(i===athlete)return week.events.has(n)
   if(i===1||i===2)return points[n]?.kind!=='exit'&&(i===1?week.flight:week.sprint).has(n)
   if(map==='plaza')return week.lunch.has(n)
   if(map==='canteen')return week.tray.includes(n)
   return i===dorm?week.rested&&!['exit','residence'].includes(points[n]?.kind):map==='room'?week.research.has(n):week.done.includes(i)
 }
 function refresh(){
   game.querySelector('.bar').hidden=false
   points=stations(map,i,week)
   advisor.begin()
   const title=rooms.includes(map)?titles[i]:planetName(i)
   game.querySelector('h1').textContent=title
   game.querySelector('.seal').innerHTML=icon(i===dorm?'rest':i===4?'paint':i===athlete?'medal':i===1?'research':i===2?'hack':i===3?'hall':i?'world':'library')
   $('eyebrow').textContent=week.dayName+'  ·  '+worlds[i].life+(i!==5?'  '+gems(week.health[i]):'')
   $('pins').innerHTML=points.map((t,n)=>{
     const done=t.kind!=='exit'&&t.kind!=='library'&&pinDone(n)
     const focus=!done&&n===nextStop()&&!(map==='dormitory'&&week.rested)
     const locked=(map==='sports'&&n===2&&week.events.size<2)||(['labs','arena','district'].includes(map)&&n>nextStop())||(map==='plaza'&&n===2&&(!week.lunch.has(0)||!week.lunch.has(1)))
     return '<div class="anchor'+(locked?' gated':'')+'"><button data-station="'+n+'" class="'+(focus?'mainPin':'pin')+(done?' complete':'')+'">'+icon(done?'sequence':t.kind)+t.title+'<i class="edgeTip" aria-hidden="true"></i></button><i class="tether"></i></div>'
   }).join('')
   $('pins').querySelectorAll('button').forEach((el,n)=>el.onclick=()=>go(points[n]))
   $('warp').hidden=false;$('endDay').hidden=false
   $('warp').innerHTML=icon('world')+(week.phase==='warp'?'Jump to '+worlds[week.other].place:'Teleport')
   $('warp').onclick=()=>{if(!mode&&!transition)week.phase==='warp'?warpTo(week.other):atlas()}
   lanternUI()
   lastMessage='';guide();meters();placePins()
 }
 function lanternUI(){
   const hidden=week.found.has(map)
   if(sites[map])art.surface(map).userData.lantern.visible=!hidden
   $('trail').classList.toggle('saved',hidden)
   $('trail').setAttribute('aria-pressed',String(scout))
   $('trail').querySelector('span').textContent=week.found.size+'/7'
   $('bearing').hidden=!scout||!outdoors()
   if(scout)bearing()
 }
 function beacon(){
   if(!outdoors()||week.found.has(map))return
   const [x,z]=sites[map]
   return {kind:'lantern',title:'the lantern',x,z,object:[x,z,1.03,1.03],high:locationY(map,x,z)+1.68}
 }
 function bearing(){
   const [x,z]=sites[map],dx=x-pos[0],dz=z-pos[1]
   const theta=Math.atan2(dx,dz)-Math.atan2(angle.x,angle.z)
   const dir=Math.PI-theta
   const [u,v]=screen(camera,pos[0],locationY(map,...pos)+.53,pos[1])
   $('bearing').style.left=clamp(u,61,innerWidth-61)+'px'
   $('bearing').style.top=clamp(v,125,innerHeight-125)+'px'
   $('bearing').style.setProperty('--dir',dir+'rad')
   $('bearing').querySelector('b').textContent=Math.ceil(Math.hypot(dx,dz))+' m'
 }
 function track(){
   if(!outdoors()||mode||transition)return
   if(week.phase==='warp'){toast('Jump while the rift is open · J');return}
   if(week.found.has(map)){toast('Found here · '+(8*week.reserve)+'s in reserve');return}
   scout=!scout
   if(!scout&&destination?.kind==='lantern'){path=[];destination=null;dirty=true}
   lanternUI();guide();placePins()
   if(scout)toast('Follow the arrow or tap the clue · +8s',1700)
 }
 function collect(){
   if(!outdoors()||week.found.has(map)||distance(pos,sites[map])>.77)return
   if(week.find(map)){
     scout=false;lanternUI();dirty=true;sound.chord(523)
     toast('Lantern found · '+week.reserve*8+'s in reserve',2400)
   }
 }
 function placePins(){
   if(scout&&outdoors())bearing()
   const warp=week.phase==='warp'
   let goal=nextStop()
   if(map==='dormitory'&&week.rested||week.done.includes(i)&&outdoors())goal=-1
   navigation.layout({map,points,pos,destination,path,goal,scout,follow:following(),warp,
     hide:!!transition||map==='impact'||!!task?.shot||mode==='signal'})
 }
 function meters(){
   const bars=$('meters').querySelectorAll('i')
   ;[week.energy,week.stress].forEach((v,j)=>{
     const bar=bars[j]
     if(bar.getAttribute('aria-valuenow')===String(v))return
     bar.setAttribute('aria-valuenow',String(v))
     bar.classList.toggle('critical',j?v>=80:v<=20)
     bar.style.setProperty('--value',v+'%')
     bar.nextElementSibling.textContent=v+'%'
   })
 }
 function clock(){
   const live=week.phase!=='explore'&&week.phase!=='report'
   $('hudTime').hidden=!live
   const warning=warningFor(week)
   game.classList.toggle('pressure',!!warning)
   if(!paused&&!transition)receiver.warn(warning)
   if(!live)return
   const label=warning?.label||(week.phase==='warp'?'Rift closing':week.phase==='second'?'Last chance':week.focusBonus?'Observer +'+week.focusBonus+'s':'Deadline')
   const s=week.timer.toFixed(1)+'s'+(week.reserve&&week.phase!=='warp'?'  +'+week.reserve*8+'s':'')
   if(mode==='task'||mode==='atlas'){
     const count=$('count')
     count.classList.toggle('rxUrgent',!!warning)
     const readout=(warning?(week.phase==='warp'?'Rift closing · ':'Incursion · '):week.phase==='work'&&week.focusBonus?'+'+week.focusBonus+'s · ':'')+s
     if(count.textContent!==readout)count.textContent=readout
   }
   if($('hudTime').dataset.display!==s+label){
     $('hudTime').dataset.display=s+label
     $('hudTime').classList.toggle('urgent',!!warning)
     $('hudTime').innerHTML='<small>'+label+'</small>'+s
   }
 }
 function nextStop(){
   if(map==='sports')return points.findIndex((_,n)=>!week.events.has(n))
   if(map==='bedroom')return week.rested?1:0
   if(map==='dormitory')return 0
   if(map==='district')return week.show.size%3
   if(map==='painting')return week.show.has(0)?1:0
   if(map==='training')return week.flight.has(0)?1:0
   if(map==='labs')return week.flight.size%3
   if(map==='workshop')return week.sprint.has(0)?1:0
   if(map==='arena')return week.sprint.size%3
   if(map==='canteen')return week.order[week.tray.length]??3
   if(map==='plaza')return [0,1,2].find(n=>!week.lunch.has(n))??0
   const next=points.findIndex((t,n)=>t.kind!=='exit'&&!pinDone(n))
   return next>=0?next:points.findIndex(t=>t.kind==='exit')
 }
 function guide(){
   if(!points.length)return
   near=points.findIndex(t=>Math.hypot(pos[0]-t.x,pos[1]-t.z)<1.05)
   const urgent=week.phase==='warp'
   const active=week.work(i)
   let a=map==='campus'?'Enter the library':map==='room'?'Library tasks · '+week.research.size+'/3':points[0].title
   let b=map==='campus'?'Click the building or use WASD and Space.':map==='room'?'Choose a station to walk there.':'Click the building to start.'
   if(active&&!week.paid.has(i)&&map!=='campus'&&i!==3){
     const cost=price(i,week.done.length>0)
     b='Start · −'+cost.energy+' energy · '+(cost.stress>0?'+':'')+cost.stress+' stress'
     if(week.energy<=cost.energy||week.stress+cost.stress>=100)b='Burnout risk · rest at the Dorm first.'
   }
   if(!active&&i!==5){a='Free exploration';b='Practice here or teleport to a deadline.'}
   if(i===4&&week.show.size<3){
     a=(active?'':'Practice · ')+week.pairing.jobs[i]+' · '+week.show.size+'/3'
     b=map==='painting'?(week.show.has(0)?'Exit the studio to frame your print.':'Paint at the easel on the green rug.'):[
       'Enter the glass studio to paint.','Frame your print at the Art Gallery.','Take a photo at the river exhibition.'][week.show.size]
   }
   if(i===athlete&&week.events.size<3){
     a=(active?'':'Practice · ')+'Sports day · '+week.events.size+'/3'
     b=['Clear three hurdles on the track.','Beat the blue cap in the pool.','Enter the stadium and score twice.'][nextStop()]
   }
   if(i===1&&week.flight.size<3){
     a=(active?'':'Practice · ')+'Rover launch · '+week.flight.size+'/3'
     b=map==='training'?(week.flight.has(0)?'Exit the lab for the Robotics yard.':'Teach the rover at the center console.'):[
       'Enter AI Research to train your rover.','Run a brake test at Robotics.','Launch the rover at Quantum Labs.'][week.flight.size]
   }
   if(i===2&&week.sprint.size<3){
     a=(active?'':'Practice · ')+'Hackathon · '+week.sprint.size+'/3'
     b=map==='workshop'?(week.sprint.has(0)?'Leave the hall to submit your project.':'Connect your demo at Team 01.'):[
       'Enter Hackathon Hall to build your demo.','Submit at the conference center.','Pitch to the judges at the stage.'][week.sprint.size]
   }
   if(i===3&&week.lunch.size<3){
     const step=nextStop()
     const practice=active?'':'Practice · '
     if(map==='canteen'){
       a=practice+(step===3?'Lunch is packed':'Order · '+week.order.map(k=>meals[k]).join(' → '))
       b=step===3?'Exit the hall to continue.':'Collect '+meals[step]+' · '+week.tray.length+' of 2 packed'
     }else{
       a=practice+'Lunch for two · '+week.lunch.size+'/3'
       b=['Enter the hall to collect lunch.','Brew two cups at the café.','Meet your friend at the riverside.'][step]
     }
   }
   if(i===dorm){
     a=week.rested?'Rested today':map==='bedroom'?'Rest in your room':'One rest per day'
     b=week.rested?(map==='bedroom'?'Exit the dorm or teleport.':'Choose your next planet.'):'Up to +38 energy · −24 stress'
   }
   if(opener()){
     a='Today · '+week.pair.map(j=>worlds[j].place).join(' & ')
     b='Tap Teleport or press T to start'
   }
   if(near>=0&&!pinDone(near)&&!b.startsWith('Burnout')&&((i!==1&&i!==3&&i!==2&&i!==4)||nextStop()===near))b='Space · '+points[near].title
   if(urgent){a='Reach the '+worlds[week.other].place;b='Press J to teleport before time runs out.'}
   if(scout&&outdoors()&&!urgent){
     a=sites[map][2];b='Tap to follow the lantern trail · +8s'
   }
   if(destination){
     const stop={residence:'Maple Hall',rest:'your bed',meditate:'the pavilion',fire:'the campfire',glass:'the glass studio',paint:'the easel',frame:'the gallery',photo:'the exhibition',hurdle:'the track',swim:'the pool',goal:'the stadium',research:'AI Research',train:'the console',trial:'Robotics',launch:'Quantum Labs',hack:'Hackathon Hall',wire:'Team 01',ship:'the conference center',pitch:'the pitch stage',library:'the library',hall:'the food court',exit:'the exit'}
     a=stop[destination.kind]?'Heading to '+stop[destination.kind]:'Walking to '+destination.title.toLowerCase()
     b='Move with WASD to cancel.'
   }
   const key=a+'|'+b
   if(key===lastMessage)return
   lastMessage=key
   $('instruction').innerHTML=icon(urgent?'world':scout?'lantern':opener()?'world':i===dorm?'rest':i===4?'paint':i===athlete?'medal':i===1?'research':i===2?'hack':i===3?'hall':'book')+'<div>'+a+'<span>'+b+'</span></div>'
 }
 function go(t){
   if(mode||transition||!t)return
   if(map==='sports'&&t.kind==='goal'&&week.events.size<2){
     toast('Finish hurdles and swimming to qualify.');return
   }
   if(map==='labs'&&points.indexOf(t)>week.flight.size){
     toast(week.flight.has(0)?'Test the rover at Robotics before launch.':'Train the rover inside AI Research first.');return
   }
   if(map==='district'&&points.indexOf(t)>week.show.size){
     toast(week.show.has(0)?'Frame your print at the gallery first.':'Paint a landscape in the glass studio first.');return
   }
   if(map==='arena'&&points.indexOf(t)>week.sprint.size){
     toast(week.sprint.has(0)?'Submit your project before pitching.':'Build your demo inside Hackathon Hall first.');return
   }
   if(t.kind==='friend'&&(!week.lunch.has(0)||!week.lunch.has(1))){
     toast(week.lunch.has(0)?'Bring coffee from the café.':'Collect lunch at the hall first.');return
   }
   if(destination&&['hall','library','hack','research','glass','residence'].includes(destination.kind)&&!walkable(map,...pos))return
   if(t.kind){
      const project=screen(camera,t.x,.1,t.z)
      if(!following()&&zoom!==1&&(project[0]<0||project[0]>innerWidth||project[1]<0||project[1]>innerHeight)){zoom=1;frameCamera();placePins()}
   }
   const steps=route(map,pos,[t.x,t.z])
   if(!steps){toast('Choose a clear path or a marked destination.',1150);return}
   if(scout&&t.kind&&t.kind!=='lantern'){scout=false;lanternUI()}
   path=steps;dirty=true;destination=t.kind?t:null
   if(destination?.kind==='residence')path.push([-11.745,6.427])
   if(destination?.kind==='library')path.push([-2.076,2.331],[-2.076,.414])
   if(destination?.kind==='research')path.push([0,4.014])
   if(destination?.kind==='hack'||destination?.kind==='glass')path.push([t.x-.627,t.z-.627])
   if(destination?.kind==='hall')path.push([1.27,-2.206],[1.27,-3.971])
   placePins();guide()
 }
 function interact(){
   if(week.phase==='warp'){warpTo(week.other);return}
   if(opener()||map==='dormitory'&&week.rested&&near<0){atlas();return}
   const n=near>=0&&!pinDone(near)?near:nextStop()
   go(points[n]||points[0])
 }
 function move(dt){
   let u=0,v=0
   for(let n=0;n<4;n++)if(moveKeys[n].some(k=>keys.has(k))){
     if(n===0)u--;if(n===3)u++;if(n===1)v--;if(n===2)v++
   }
   if(!u&&!v&&!path.length&&!moving&&!tracking){guide();return}
   const wasMoving=moving
   const before=[...pos],speed=dt*(keys.has('shift')&&outdoors()?1.61:1)*(map==='sports'?7.77:map==='arena'||map==='district'||map==='dormitory'||map==='labs'?6.46:map==='campus'||map==='plaza'?5.65:4.72)
   if(u||v){
     if(destination&&['hall','library','hack','research','glass','residence'].includes(destination.kind)&&!walkable(map,...pos))pos=[destination.x,destination.z]
     path=[];destination=null
     const a=Math.atan2(angle.x,angle.z),s=speed/Math.hypot(u,v)
     const x=s*(u*Math.cos(a)+v*Math.sin(a)),z=s*(-u*Math.sin(a)+v*Math.cos(a))
     const steps=Math.max(1,Math.ceil(speed/.051))
     for(let n=0;n<steps;n++){
       if(walkable(map,pos[0]+x/steps,pos[1]))pos[0]+=x/steps
       if(walkable(map,pos[0],pos[1]+z/steps))pos[1]+=z/steps
     }
   }else if(path.length){
     const d=distance(pos,path[0])
     if(d<=speed)pos=path.shift()
     else pos=pos.map((a,k)=>a+(path[0][k]-a)*speed/d)
     if(!path.length&&destination){
       const t=destination;destination=null
       if(t.kind==='library')travel('room',0)
       else if(t.kind==='hall')travel('canteen',3)
       else if(t.kind==='research')travel('training',1)
       else if(t.kind==='residence')travel('bedroom',dorm)
       else if(t.kind==='glass')travel('painting',4)
       else if(t.kind==='hack')travel('workshop',2)
       else if(t.kind==='exit')travel('exit',i)
       else if(t.kind!=='lantern')enterTask(t)
     }
   }
   moving=distance(before,pos)>.0001
   if(wasMoving&&!moving){renderer.shadowMap.needsUpdate=true;dirty=true}
   if(moving)collect()
   if(following()&&(moving||tracking)){
     tracking=view.aim(map,pos,zoom,reduced.matches?0:dt)
     dirty=true
   }else if(moving&&!task?.shot){
     const [x,y]=screen(camera,pos[0],.1,pos[1])
     if(x<40||x>innerWidth-40||y<104||y>innerHeight-79){
       target.x+=pos[0]-before[0];target.z+=pos[1]-before[1]
       camera.position.copy(target).add(angle);camera.updateMatrixWorld();dirty=true;placePins()
     }
   }
   guide()
 }
 function restAt(t){
   const label={rest:'Take a nap',meditate:'Meditate',fire:'Sit by the fire'}[t.kind]
   const gain=Math.min(38,100-week.energy),relief=Math.min(24,week.stress)
   const change='+'+gain+' energy · −'+relief+' stress'
   const info=week.rested?'You already rested today.':week.timer?'Your deadline is still running.':'You can rest once each day.'
   function recover(){
     if(week.rested){close();return}
     week.energy+=gain;week.stress-=relief;week.rested=true
     close();sound.chord(247);toast('Rested · '+change,2300)
   }
   task={shot:t.shot,tick(){},key(k){if(k===' '||k==='enter')recover()}}
   const title={rest:'Dorm Room',meditate:'Pond Pavilion',fire:'Campfire'}[t.kind]
   const body='<div id="race"><div class="eventLabel"><strong>'+label+'</strong><span id="score">'+(week.rested?'Rested':change)+'</span></div>'+
     '<div class="eventActions"><button id="recover" class="ready">'+(week.rested?'Return':'Rest')+' · Space</button></div><div id="feedback">'+info+'</div></div>'
   modal('task',title,body,[['Leave','',close]])
   $('recover').onclick=recover
   toast('');zoom=1;frameCamera()
   game.querySelector('h1').textContent=title
 }
 function enterTask(t){
   const n=points.indexOf(t),practice=!week.work(i)
   if(i===dorm){restAt(t);return}
   if((i===athlete||i===1||i===2||i===4)&&pinDone(n)){toast('Already complete · follow the gold marker.');return}
   if(i===3&&t.kind==='dish'&&week.lunch.has(0)){toast('Lunch is packed. Head for the exit.');return}
   if(!practice&&pinDone(n)){toast('Already done. Choose another station.');return}
   if(!practice){
     const firstTask=week.phase==='explore'
     week.start(i);meters();paintObserver()
     if(firstTask&&week.focusBonus)sound.tone(880,0,.14,.032)
     if(week.exhausted){settle();return}
   }
   if(t.kind==='dish'){
     const wanted=week.order[week.tray.length]
     if(wanted!==n){
       sound.tone(108)
       if(!practice){
         week.mistake(i);meters()
         if(week.exhausted){settle();return}
       }
       toast('Next up · '+meals[wanted]+(practice?'':' · +6 stress'));return
     }
     week.tray.push(n);sound.chord(440)
     if(week.tray.length===2){
       if(practice)week.lunch.add(0)
       else week.complete(3,0)
       toast('Lunch packed · exit the hall')
     }else toast(t.title+' packed · next up '+meals[week.order[1]])
     refresh();return
   }
   task=challenge({place:i,artwork:week.artwork,shots:week.shots,field:art.surface(map).userData.teams,pilot:week.pilot,kind:t.kind,title:t.title,tone:sound.tone,
     feedback:practice?'Try again.':'Miss · +6 stress',
     miss(){
       if(!practice){week.mistake(i);meters();if(week.exhausted)settle()}
     },
     success(){
       close();dirty=true;sound.chord()
       if(practice){
         if(i===0){
           week.research.add(n)
           if(week.research.size===3)week.research.clear()
         }
         if(i===athlete||i===1||i===2||i===4){
           const progress=i===athlete?week.events:i===4?week.show:i===1?week.flight:week.sprint
           progress.add(n)
           if(progress.size===3)progress.clear()
         }
         if(i===3){
           week.lunch.add(n)
           if(n===2){week.tray=[];week.lunch.clear()}
         }
         toast('Practice complete · no energy spent');refresh();return
       }
       const saved=week.complete(i,n)
       if(week.done.length===2){settle();return}
       toast(saved?worlds[i].life+' saved · +100 pts'+(week.rebates.get(i)?' · +'+week.rebates.get(i)+' energy':''):t.title+' complete · '+(i===athlete?week.events:[week.research,week.flight,week.sprint,week.lunch,week.show][i]).size+' of 3',1350)
       refresh()
     }})
   modal('task',t.title,task.markup,[[practice?'Leave practice':'Back to planet','',close]])
   task.bind()
   if(task.shot){
     toast('');zoom=1;frameCamera()
     game.querySelector('h1').textContent=t.title
     popup.querySelector('.choices button').textContent='Leave'
   }
 }
 function animate(dt){
   elapsed+=dt
   if(transition){
     transition.t+=dt
     const {electric,t}=transition
     if(electric)transition.pulse=phase(t)
     if(!transition.switched&&(t>=(electric?crossing:.229)||reduced.matches)){
       transition.switched=true
       const exit=transition.name==='exit'
       switchMap(exit?'out':transition.name,transition.j)
       if(exit)pos=transition.j===1||transition.j===2||transition.j===4||transition.j===dorm?[points[0].x,points[0].z]:transition.j===3?[1.27,-1.419]:[-1.65,2.592]
       if(exit){frameCamera();placePins()}
     }
     if(t>=(electric?landing:.593)||reduced.matches){
       dirty=true
       if(electric){
         jump.reset()
         renderer.shadowMap.needsUpdate=true
         game.classList.remove('jumping')
       }
       transition=null;$('transit').hidden=true
     }
   }else if(mode==='impact'){
     age+=dt
     if(age>=0&&!hit){sound.impact();hit=true}
     if(reduced.matches)age=Math.max(age,aftermath-1.65)
     if(age>aftermath){if(rehearsal)returnFromTest();else report()}
   }else if(!paused&&mode!=='report'&&mode!=='review'){
     if(!mode)move(dt)
     if(week.phase!=='report'&&week.phase!=='explore'){
       week.timer=Math.max(0,week.timer-dt)
       if(!week.timer){
         if(week.extend()){
           lanternUI();sound.chord(494);toast('Lantern used · 8 more seconds',1850)
         }else settle()
       }
     }
     if(mode==='task'){
       task?.tick(dt)
       if(task?.pan){
         camera.position.copy(target).add(angle)
         camera.position.x+=task.pan()
         camera.updateMatrixWorld()
       }
     }
   }
   if(mode==='signal')return
   clock()
   const animated=map==='impact'&&mode==='impact'&&!reduced.matches||mode==='task'&&task?.shot
   const walking=(!mode&&moving)||transition
   if(dirty||animated||walking||(!mode&&!soft&&!reduced.matches&&elapsed-drew>1/16)){
     const pulse=transition?.pulse
     if(walking||dirty||animated)placePins()
     hero.update(task?.shot?'impact':map,pos,path,elapsed,!!walking&&!pulse,reduced.matches?null:transition,i===3?week:null)
     if(!soft&&(moving||task?.shot&&!task.pan)&&elapsed-lastShadow>1/24){renderer.shadowMap.needsUpdate=true;lastShadow=elapsed}
     if(map==='impact'){
       const moment=reduced.matches?1.45:age
       impactCamera(camera,target,moment,reduced.matches)
       art.crash(moment,moment,week.pair,rehearsal?week.pair:week.missed,camera.aspect)
       renderer.shadowMap.needsUpdate=!soft||dirty||Math.floor(age*8)!==Math.floor((age-dt)*8)
     }else art.update(elapsed,0)
     if(pulse){
       if(!soft||Math.floor(pulse.t*6)!==Math.floor((pulse.t-dt)*6))renderer.shadowMap.needsUpdate=true
       jump.draw(pulse,sound.receiver,render)
     }else render(world,camera.position.distanceTo(target))
     dirty=false;drew=elapsed
   }
 }
 function loop(now){
   const dt=Math.min(.08,(now-(last||now))*.001)
   if(!title.active)adapt(now-last)
   last=now
   if(title.active)title.frame(now)
   else if(mode==='signal')receiver.frame(now)
   else if(!paused||dirty)animate(dt)
   requestAnimationFrame(loop)
 }
 $('view').onclick=()=>{
   if(!outdoors()||mode||transition)return
   follow=!follow;zoom=1;frameCamera();placePins()
   toast(follow?'Follow view · Drag to orbit':'Bird’s-eye view · C to follow',1320)
 }
 $('light').onclick=()=>{
   if(!outdoors()||mode||transition)return
   lighting=!(lighting??nightMap());frameCamera();placePins()
 }
 $('trail').onclick=track
 $('audio').onclick=()=>{
   const on=sound.toggle()
   $('audio').dataset.muted=String(!on)
   $('audio').innerHTML=icon(on?'sound':'muted')
   if(!on)receiver.silence()
 }
 $('help').onclick=()=>{if(!mode)help()}
 $('pause').onclick=pause
 $('endDay').onclick=endDay
 $('instruction').onclick=()=>{if(!mode){if(scout&&week.phase!=='warp'){go(beacon());return}if(map==='dormitory'&&week.rested&&week.phase!=='warp')atlas();else if((i===athlete||i===1||i===2||i===4||i===3)&&week.phase!=='warp')go(points[nextStop()]);else interact()}}
 canvas.addEventListener('pointerdown',e=>{
   if(mode||transition||e.button!==0||!e.isPrimary)return
   turning={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
   canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
   if(!turning||turning.id!==e.pointerId||mode||transition||!following())return
   const dx=e.clientX-turning.x,dy=e.clientY-turning.y
   if(!turning.drag&&Math.hypot(dx,dy)<5)return
   turning.drag=true;turning.x=e.clientX;turning.y=e.clientY
   view.orbit(dx,dy);view.aim(map,pos,zoom);dirty=true
   if(scout)bearing()
 })
 canvas.addEventListener('pointercancel',()=>turning=null)
 canvas.addEventListener('pointerup',e=>{
   if(!turning||e.pointerId!==turning.id)return
   const drag=turning.drag;turning=null
   if(drag||mode||transition)return
   const lamp=beacon()
   const target=pick(camera,e,lamp?[lamp,...points]:points,art.surface(map),map)
   if(target?.blocked)toast('Choose a path or a marked entrance.',1050)
   else go(target)
 })
 canvas.addEventListener('wheel',e=>{
   if(mode||transition)return
   e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.00118),.875,1.75)
   frameCamera();placePins()
 },{passive:false})
 addEventListener('resize',resize)
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   if(title.active){title.key(e);return}
   const k=e.key.toLowerCase()
   if(mode==='signal'){
     if(k===' '||k==='enter')e.preventDefault()
     receiver.key(k);return
   }
   if(mode==='impact'&&(k==='escape'||k===' ')){
     e.preventDefault()
     if(rehearsal)returnFromTest()
     else report()
     return
   }
   if(transition)return
   if(k==='escape'){
     if(['pause','help','end'].includes(mode))popup.querySelector('.choices button')?.click()
     else if(['task','atlas','observer'].includes(mode))close()
     else if(mode==='review')report()
     else if(!mode)pause()
     return
   }
   if(k==='m'){$('audio').click();return}
   if(mode==='observer'&&k==='t'){atlas();return}
   if(mode==='task'){
     if(k.startsWith('arrow')||k===' ')e.preventDefault()
     task.key(k);return
   }
   if(mode)return
   if(k==='h'){help();return}
   if(k==='c'){$('view').click();return}
   if(k==='n'){$('light').click();return}
   if(k==='l'){track();return}
   if(k==='o'){briefing();return}
   if(k==='t'){atlas();return}
   if(k==='j'&&week.phase==='warp'){warpTo(week.other);return}
   if(k===' '||k==='e'||k==='enter'){e.preventDefault();interact();return}
   if(k.startsWith('arrow'))e.preventDefault()
   keys.add(k)
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>{keys.clear();if(week.timer>0)pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&week.timer>0)pause()})
 game.hidden=false
 // Explore the Dorm before choosing which opening deadline to attempt.
 const opening=['studio','sports','library','food','arena','labs'].some(key=>query.has(key))?week.pair[0]:dorm
 if(opening===dorm&&!['warning','teleport','play','overview'].some(key=>query.has(key))){
   mode='title';paused=true
   renderer.setPixelRatio(soft?Math.min(.91,1280/innerWidth):scale())
   renderer.setSize(innerWidth,innerHeight)
   camera.aspect=innerWidth/innerHeight
   title.open()
 }else{
   switchMap(opening?'out':'campus',opening);resize();animate(0)
   if(query.has('warning'))signal(true,true)
   else if(query.has('teleport'))atlas()
 }
 status.hidden=true;document.body.dataset.ready='yes'
 requestAnimationFrame(loop)
}
