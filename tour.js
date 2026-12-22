const slides=[
 ['rescue','Six ambitions. One week.','Each planet is a part of your life. Two deadlines collide every day. Keep at least three planets alive through Sunday.','Miss a deadline and lose one ◆. Lose both and the planet collapses.',73,48,43,55,'Incursion'],
 ['guided-dorm','Start at the Dorm','Tap Teleport or press T to open the planet map. You have time to plan until you start a task.','Return here to rest once a day. Keep energy above zero and stress below 100%.',91,93,17,10,'Teleport'],
 ['observer-map','Pick one deadline','Choose either highlighted planet. In this example, Sports and Studio are due. Practice planets can wait.','Start on the planet The Observer recommends for 8 extra seconds.',66,63,16,24,'Due today'],
 ['guided-library','Tap the gold label','The arrow above you follows the path. Tap it or the building label to walk there and enter automatically.','Prefer to steer? Move with WASD or the arrow keys. Press Space to interact.',35,24,14,9,'Enter here'],
 ['guided-desks','Finish three tasks','Tap a station and follow its instructions. Starting your first task starts the clock. Follow the arrow to the next task.','For example, start at Find sources inside the Library. Mistakes raise stress.',35,52,12,9,'First task'],
 ['guided-dorm','Jump to save both','After three tasks, Teleport becomes Jump. Tap it or press J within 8 seconds to reach the other planet.','Finish its tasks before time runs out to save both. Ending the day early costs each unfinished planet a ◆.',91,93,17,10,'Jump appears here']
]
const pictures=/*screens*/{}
let seen=false
try{seen=localStorage.getItem('ioa.tour.v1')==='yes'}catch{}
export function showTour(root,finish,back,endless=false,force=false){
  if(seen&&!force){finish();return}
  let step=0
  const leave=fn=>{
    if(!force){seen=true;try{localStorage.setItem('ioa.tour.v1','yes')}catch{}}
    root.onkeydown=null
    fn()
  }
  function draw(){
    const [photo,title,body,tip,x,y,w,h,label]=slides[step]
    const last=step===slides.length-1
    root.dataset.page='tour'
    root.innerHTML=`<article class="manual tour" aria-label="Flight briefing">
      <section><small>FLIGHT BRIEFING &nbsp; / &nbsp; 0${step+1} OF 06</small>
      <h2>${title}</h2>
      <figure style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%">
        <img alt="${label} in the game" src="${pictures[photo]}">
        <i></i><strong style="--arrow:${x>80?85:50}%" class="${y<40?'below':''}">${label}</strong>
      </figure></section>
      <aside aria-live="polite"><p>${endless&&!step?'Two planets face deadlines each wave. Keep at least three alive and avoid burnout for as many waves as you can.':body}</p><div>${tip}</div>
      <nav><button class="engaged">${last?force?'Done':'Play now':'Next →'}</button><button>Back</button>${!force&&!last?'<button>Skip</button>':''}</nav></aside></article>`
    const [next,prev,skip]=root.querySelectorAll('button')
    next.onclick=()=>{if(last)leave(finish);else{step++;draw()}}
    prev.onclick=()=>{if(step){step--;draw()}else back()}
    if(skip)skip.onclick=()=>leave(finish)
    next.focus({preventScroll:true})
    root.onkeydown=e=>{
      if(e.repeat){e.preventDefault();e.stopPropagation();return}
      if(e.key==='Tab')return
      e.stopPropagation()
      if(e.key==='ArrowRight')next.click()
      if(e.key==='ArrowLeft')prev.click()
      if(e.key==='Escape')back()
    }
  }
  draw()
}

