import {showTour} from 'tour'
// Main screen is rendered with the same WebGL renderer as the rest of the game.
export function frontPanel({sound,renderer,world,render,art,hero,light,quiet,settings,enter}){
  const root=document.createElement('section')
  root.id='mainMenu'
  root.hidden=true
  root.setAttribute('aria-label','Incursion of Ambitions')
  document.body.append(root)
  let returning=false,last=-1,time=0,selected=0,tab='home'
  const choices=()=>[...root.querySelectorAll('button')]
  function choose(index,focus=false){
    const all=choices()
    selected=(index+all.length)%all.length
    all.forEach((b,k)=>b.classList.toggle('engaged',k===selected))
    if(focus)all[selected].focus()
  }
  function paint(page='home',active=0){
    root.onkeydown=null;tab=page
    const back=['Back',()=>paint()]
    const launch=endless=>{
      root.dataset.page='home';root.onkeydown=null
      root.hidden=true
      document.body.classList.remove('on-title')
      sound.chord(330)
      enter(endless,returning)
    }
    const start=endless=>returning?launch(endless):showTour(root,()=>launch(endless),()=>paint(),endless)
    const options=page==='settings'?settings().map(([label,value,toggle],index)=>[
      label+'<b>'+value+'</b>',()=>{toggle();paint('settings',index)}
    ]).concat([back]):[
      [returning?'Continue':'Start game',()=>start(false)],
      ...(!returning?[['Endless mode',()=>start(true)]]:[]),
      ['How to play',()=>showTour(root,()=>paint(),()=>paint(),false,true)],
      ['Settings',()=>paint('settings')]
    ]
    root.dataset.page=page
    root.innerHTML='<div class="consoleFrame"></div><div class="boot">'+
      (page==='home'?'<h1><img src="<!--wordmark-->" alt="Incursion of Ambitions"></h1>':
        '<h2>'+'Settings'+'</h2>')+

      '<div class="bootOptions">'+options.map(([name])=>'<button type="button">'+name+'</button>').join('')+'</div></div>'
    choices().forEach((el,j)=>{
      el.onclick=()=>{sound.tone(494,0,.084,.032);options[j][1]()}
      el.onpointermove=()=>choose(j)
      el.onfocus=()=>choose(j)
    })
    choose(active)
  }
  function key(e){
    const k=e.key.toLowerCase()
    if(['arrowdown','arrowup','w','s','enter',' ','escape'].includes(k))e.preventDefault()
    if(k==='escape'&&tab!=='home')paint()
    if(k==='arrowdown'||k==='s')choose(selected+1,true)
    if(k==='arrowup'||k==='w')choose(selected-1,true)
    if(k==='enter'||k===' ')choices()[selected].click()
  }
  function frame(now,force=false){
    if(root.hidden||root.dataset.page==='tour')return
    if(last>=0&&!force&&(quiet.matches||now-last<48))return
    if(last>=0&&!quiet.matches)time+=Math.min(.11,(now-last)/1000)
    last=now
    art.opening(time)
    render(world,9.72)
  }
  function open(prior=false){
    returning=prior
    document.body.classList.add('on-title')
    hero.root.visible=false;hero.update('impact',[],[],0,false)
    art.show('title');light(.859)
    renderer.shadowMap.needsUpdate=true
    root.hidden=false
    last=-1;paint();frame(performance.now(),true)
  }
  return {open,key,frame,get active(){return !root.hidden}}
}
