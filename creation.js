import {landscape,exhibit,palettes} from 'prints'
const id=name=>document.getElementById(name)
function printOf(artwork){
 const sheet=document.createElement('canvas')
 sheet.width=900;sheet.height=600
 landscape(sheet.getContext('2d'),artwork)
 return sheet
}
function compose({artwork,success,tone}){
 const draft={...artwork}
 let stage=0,age=0,pen,painted=-1
 function draw(){
   if(!stage)draft.sun=.5+.273*Math.sin(.699+age*1.7)
   else draft.boat=.5-.247*Math.sin(.38+age*1.84)
   landscape(pen,draft,stage+1)
   painted=age
 }
 function choose(n){
   if(n<0||n>=palettes.length||!Number.isInteger(n))return
   draft.palette=n
   id('inks').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)))
   draw()
 }
 function place(){
   if(stage){Object.assign(artwork,draft);exhibit(artwork);success();return}
   stage++;age=0;tone(494);draw()
   id('place').textContent='Place sailboat · Space'
 }
 return {
   markup:'<p>Pick a palette. Stop the sun and sailboat where you want them.</p>'+
    '<canvas id="print" width="600" height="400" aria-label="A lake between mountains at sunset"></canvas>'+
    '<div id="inks">'+palettes.map(([name,top,low,,far,,near],n)=>
     '<button data-ink="'+n+'"><i style="background:linear-gradient(125deg,'+top+','+low+' 52%,'+far+' 53%,'+near+')"></i>'+name+'</button>').join('')+
    '</div><button id="place" class="primary">Place sun · Space</button>',
   bind(){
     pen=id('print').getContext('2d')
     id('inks').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{choose(j);tone(293+j*74)})
     id('place').onclick=place;choose(draft.palette)
   },
   key(k){if(k===' '||k==='enter')place();else if(/^[123]$/.test(k))choose(+k-1)},
   tick(dt){age+=dt;if(age-painted>=.032)draw()}
 }
}
function assemble({artwork,success,tone}){
 const sheet=printOf(artwork)
 const turns=Array.from({length:6},()=>1+Math.floor(Math.random()*3))
 let hanging=0
 function rotate(n){
   if(hanging||!turns[n]||turns[n]===4)return
   turns[n]++
   const b=id('tiles').children[n]
   b.firstChild.style.transform='rotate('+90*turns[n]+'deg)'
   b.disabled=turns[n]===4
   tone(b.disabled?589:294,0,.1)
   const count=turns.filter(v=>v===4).length
   id('upright').textContent=count+' / 6'
   if(count===6){
     id('tiles').classList.add('hung')
     hanging=.596
   }
 }
 return {
   markup:'<p>Rotate the tiles to restore your print. Tap or use keys 1–6.</p>'+
     '<div id="tiles">'+turns.map((v,n)=>'<button data-piece="'+n+'" aria-label="Rotate tile '+(n+1)+'"><canvas width="300" height="300" style="transform:rotate('+v*90+'deg)"></canvas><span>'+(n+1)+'</span></button>').join('')+
     '</div><div class="between" id="mat"><span>'+palettes[artwork.palette][0]+' · Lake series</span><b id="upright">0 / 6</b></div>',
   bind(){
     Array.from(id('tiles').children).forEach((b,j)=>{
       b.firstChild.getContext('2d').drawImage(sheet,300*(j%3),300*Math.floor(j/3),300,300,0,0,300,300)
       b.onclick=()=>rotate(j)
     })
   },
   key(k){if(/^[1-6]$/.test(k))rotate(+k-1)},
   tick(dt){if(hanging>0&&(hanging-=dt)<=0)success()}
 }
}
function photograph({artwork,success,tone,miss,feedback}){
 let age=0,offset=.88,cool=0,hold=0,lastGreen=-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function aim(){
   offset=.88*Math.cos(age*1.39)
   const ready=Math.abs(offset)<.35
   if(ready)lastGreen=age
   id('shutter').classList.toggle('ready',ready)
   id('score').textContent=ready?'In focus':'Align shot'
   id('finder').style.left=50-offset*45+'%'
 }
 function shoot(){
   if(cool>0||hold>0)return
   // Let a tap on the last visible green frame reach the next simulation step.
   if(age-lastGreen<=.105){
     tone(969,0,.06);tone(695,.066,.072)
     id('feedback').textContent='Photo captured'
     id('score').textContent='Perfect!'
     id('shutter').disabled=true;hold=.493
   }else{
     id('feedback').textContent=feedback
     cool=.616;tone(131);miss()
   }
 }
 return {
   shot:8,pan:()=>reduced?0:offset,
   markup:'<div id="race"><div class="eventLabel"><strong>Catch the center</strong><span id="score"></span></div>'+
    '<div id="lens"><i id="finder"></i></div><div class="eventActions"><button id="shutter">Shoot · Space</button><a id="savePrint" download="Studio-Planet.png">Save art ↓</a></div>'+
    '<div id="feedback">Shoot when the marker turns green.</div></div>',
   bind(){id('shutter').onclick=shoot;id('savePrint').href=printOf(artwork).toDataURL();aim()},
   key(k){if(k===' '||k==='enter')shoot()},
   tick(dt){
     if(hold>0){hold-=dt;if(hold<=0)success();return}
     if(cool>0&&(cool-=dt)<=0)id('feedback').textContent='Shoot when the marker turns green.'
     age+=dt;aim()
   }
 }
}
export function artTask(options){
 return options.kind==='paint'?compose(options):options.kind==='frame'?assemble(options):photograph(options)
}
