const item=id=>document.getElementById(id)
const choose=a=>a[Math.floor(Math.random()*a.length)]
const rotate=m=>((m<<1)&15)|(m>>3)
const connectors=[1,2,4,8],steps=[-3,1,3,-1],edges=[[30,0],[60,30],[30,60],[0,30]]
// Connect the west terminal on row two to the east terminal. Build a
// solvable path before scrambling the elbow and straight pieces.
export function circuit(){
 const route=choose([[3,0,1,2,5],[3,6,7,8,5],[3,0,1,4,7,8,5],[3,6,7,4,1,2,5]])
 const masks=Array.from({length:9},()=>choose([3,5,6,9,10,12]))
 for(let i=0;i<route.length;i++){
   const cell=route[i]
   const a=i===0?8:connectors[steps.indexOf(route[i-1]-cell)]
   const b=i===route.length-1?2:connectors[steps.indexOf(route[i+1]-cell)]
   let m=a|b
   for(let j=choose([0,1,1,2,3]);j>0;j--)m=rotate(m)
   masks[cell]=m
 }
 if(trace(masks).ready)masks[3]=rotate(masks[3])
 return masks
}
export function trace(masks){
 let cell=3,from=8
 const powered=new Set()
 while(!powered.has(cell)&&(masks[cell]&from)){
   powered.add(cell)
   const exit=masks[cell]^from
   if(cell===5&&exit===2)return {powered,ready:true}
   if((exit===2&&cell%3===2)||(exit===8&&cell%3===0))break
   cell+=steps[connectors.indexOf(exit)]
   from=rotate(rotate(exit))
 }
 return {powered,ready:false}
}
export function wiring({success,miss,tone,feedback}){
 const masks=circuit()
 const markup='<p>Rotate the tiles to connect IN to OUT. Tap a tile or use keys 1–9, then run your demo.</p><div id="wires"><span>IN</span><div id="grid">'+masks.map((_,n)=>'<button data-tile="'+n+'"></button>').join('')+'</div><span>OUT</span></div><button class="primary" id="strike">Run demo · Space</button><div id="feedback" role="status"></div>'
 function draw(){
   const {powered,ready}=trace(masks)
   masks.forEach((mask,n)=>{
     const tile=document.querySelector('[data-tile="'+n+'"]')
     const ports=edges.filter((_,j)=>mask&connectors[j])
     const label=['north','east','south','west'].filter((_,j)=>mask&connectors[j]).join(' to ')
     tile.setAttribute('aria-label','Rotate '+(n+1)+', '+label)
     tile.classList.toggle('powered',powered.has(n))
     tile.innerHTML='<svg viewBox="0 0 60 60"><path d="M'+ports[0].join(' ')+'L30 30 '+ports[1].join(' ')+'"/><circle cx="30" cy="30" r="6"/></svg><small>'+(n+1)+'</small>'
   })
   item('wires').classList.toggle('ready',ready)
   item('feedback').textContent=ready?'Connected · ready to run':'Follow the green signal from the left.'
 }
 function turn(n){masks[n]=rotate(masks[n]);tone(312+18*n,0,.08,.023);draw()}
 function run(){
   if(trace(masks).ready){success();return}
   item('feedback').textContent='Open circuit · '+feedback;tone(114);miss()
 }
 return {markup,bind(){
   document.querySelectorAll('[data-tile]').forEach((b,n)=>b.onclick=()=>turn(n))
   item('strike').onclick=run;draw()
 },tick(){},key(k){
   if(/^[1-9]$/.test(k))turn(+k-1)
   else if(k===' '||k==='enter')run()
 }}
}
export function submission({tone,success,feedback,miss}){
 const files=['Game link','Public repo','Demo video','Draft notes','Private repo','Unused art']
 for(let j=5;j>0;j--){const k=Math.floor(Math.random()*(j+1));[files[j],files[k]]=[files[k],files[j]]}
 const packed=new Set()
 const markup='<p>Pack the three items the judges need to play the game, inspect the code and watch your walkthrough.</p><div class="uploads">'+files.map((f,i)=>'<button data-file="'+i+'"><small>'+(i+1)+'</small>'+f+'</button>').join('')+'</div><div id="feedback" role="status">0 / 3 attached</div>'
 function send(n){
   if(packed.has(n))return
   if(!['Game link','Public repo','Demo video'].includes(files[n])){
     item('feedback').textContent=feedback;tone(114);miss();return
   }
   packed.add(n)
   if(packed.size===3){success();return}
   const btn=document.querySelector('[data-file="'+n+'"]')
   btn.disabled=true;btn.classList.add('attached')
   item('feedback').textContent=packed.size+' / 3 attached';tone(417+91*packed.size)
 }
 return {markup,bind(){document.querySelectorAll('[data-file]').forEach((el,n)=>el.onclick=()=>send(n))},tick(){},key(k){if(/^[1-6]$/.test(k))send(+k-1)}}
}
