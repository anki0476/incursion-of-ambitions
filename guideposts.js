import * as T from 'three'
import {route,locationY,screen} from 'walk'
import {clamp} from 'core'

const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const touches=(a,b)=>a.x<b.x+b.w+6&&a.x+a.w+6>b.x&&a.y<b.y+b.h+7&&a.y+a.h+7>b.y
const range=(v,lo,hi)=>clamp(v,lo,Math.max(lo,hi))
const changes=(e,p,v)=>{if(e.style[p]!==v)e.style[p]=v}
const pixel=v=>Math.round(v)+'px'
const point=new T.Vector3()

// Project a short ground vector, not a distant point behind the camera.
// This preserves the sign through a full orbit, including steep aerial views.
function heading(camera,pos,h,to){
  const dx=to[0]-pos[0],dz=to[1]-pos[1]
  const s=.45/Math.max(.01,Math.hypot(dx,dz))
  const [x,y]=screen(camera,pos[0],h,pos[1])
  const [u,v]=screen(camera,pos[0]+dx*s,h,pos[1]+dz*s)
  return Math.atan2(v-y,u-x)
}

export function wayfinding(game,camera,go){
  const pins=game.querySelector('#pins')
  const compass=document.createElement('button')
  compass.id='routeArrow'
  compass.hidden=true
  compass.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M4 6 40 22 4 38 12 22Z"/><path d="M4 6 40 22 4 38 12 22Z"/><path d="M12 22 40 22 4 38Z"/></svg>'
  game.append(compass)
  let cached,focus
  compass.onclick=()=>{if(focus)go(focus)}

  function nextBend(map,pos,t,path){
    if(path?.length)return path[0]
    // On manual movement recompute only after a short step or a reached bend.
    if(!cached||cached.t!==t||cached.map!==map||gap(pos,cached.pos)>.39||
        (gap(pos,cached.pos)>.06&&gap(pos,cached.bend)<.35)){
      const target=[t.x,t.z],steps=route(map,pos,target)
      cached={map,t,pos:[...pos],bend:steps?.[0]||target}
    }
    return cached.bend
  }

  function layout({map,points,pos,destination,path,goal,scout,follow,warp,hide}){
    if(hide||!points.length){
      compass.hidden=true
      return
    }
    const width=innerWidth,height=innerHeight,phone=width<=680,short=height<=535
    const h=locationY(map,...pos)
    const feet=screen(camera,pos[0],h,pos[1])
    const head=screen(camera,pos[0],h+(follow?1.32:1.14),pos[1])
    const arrowY=Math.min(head[1]-20,feet[1]-35)
    const x=feet[0],y=feet[1]
    focus=scout||warp?null:destination||points[goal]
    const show=focus&&x>=0&&x<=width&&arrowY>10&&arrowY<height
    compass.hidden=!show
    if(show){
      const bend=nextBend(map,pos,focus,destination?path:null)
      const arrived=gap(pos,[focus.x,focus.z])<.5&&!destination
      const dir=arrived?Math.PI/2:heading(camera,pos,h,bend)
      changes(compass,'left',pixel(x))
      changes(compass,'top',pixel(arrowY))
      changes(compass.firstElementChild,'transform','rotate('+dir.toFixed(3)+'rad)')
      const label='Follow route · '+focus.title
      if(compass.title!==label){compass.title=label;compass.setAttribute('aria-label',label)}
      compass.classList.toggle('arrived',arrived)
    }
    const occupied=[{x:x-30,y:arrowY-25,w:60,h:y-arrowY+43}]
    const top=short?58:phone?65:width<=900?77:104
    const bottom=height-(short?51:phone?104:90)
    const safeRight=width-(short?185:phone?151:204)
    if(follow)occupied.push({x:safeRight,y:top,w:width-safeRight,h:width>1160&&!short?58:100})
    if(phone&&!game.querySelector('#hudTime').hidden)occupied.push({x:width*.5-116,y:top-3,w:232,h:34})
    const marks=points.map((t,n)=>{
      const el=pins.children[n],btn=el.firstElementChild
      const selected=focus===t
      el.classList.toggle('chosen',selected)
      const [ox,oz]=t.object||[t.x,t.z]
      // In walking view use the actionable front door, otherwise the roof.
      const door=follow&&t.kind!=='goal'&&t.kind!=='hurdle'&&t.kind!=='swim'
      const heightY=door?locationY(map,t.x,t.z)+Math.min(1.52,t.high*.62):t.high+.18
      point.set(door?t.x:ox,heightY,door?t.z:oz).project(camera)
      const px=(point.x+1)*width/2,py=(1-point.y)*height/2
      const off=point.z>1||point.z< -1||px<0||px>width||py<top-12||py>bottom+28
      const angle=heading(camera,pos,h,[t.x,t.z])
      el.classList.toggle('distant',off)
      el.classList.toggle('exit',t.kind==='exit')
      if(off)el.style.setProperty('--turn',angle.toFixed(3)+'rad')
      return {el,btn,t,n,selected,off,angle,px,py}
    })
    // Place the current objective first, then resolve overlaps without moving the camera.
    marks.sort((a,b)=>Number(b.selected)-Number(a.selected)||Number(a.off)-Number(b.off))
    const placed=[]
    for(const {el,btn,t,off,angle,px,py} of marks){
      const w=btn.offsetWidth,hb=btn.offsetHeight
      const left=9,right=width-9-w,base=bottom-hb
      let u=px-w/2,v=py-hb-10
      if(t.kind==='exit')v=py+13
      if(off){
        const vx=Math.cos(angle),vy=Math.sin(angle)
        const reach=Math.min((vx>=0?right+w/2-x:x-left-w/2)/Math.max(.001,Math.abs(vx)),
          (vy>=0?bottom-hb/2-y:y-top-hb/2)/Math.max(.001,Math.abs(vy)))
        u=x+vx*Math.max(0,reach)-w/2
        v=y+vy*Math.max(0,reach)-hb/2
      }
      const homeX=range(u,left,right),homeY=range(v,top,base)
      let rect
      const tries=[[0,0],[0,-1],[0,1],[-.75,0],[.75,0],[0,-2],[0,2],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]
      for(const [dx,dy] of tries){
        const box={x:range(homeX+dx*(w+10),left,right),y:range(homeY+dy*(hb+12),top,base),w,h:hb}
        if(!occupied.some(b=>touches(b,box))){rect=box;break}
      }
      if(!rect){
        for(let r=top;r<=base+1&&!rect;r+=hb+9)for(const l of [left,right]){
          const box={x:l,y:r,w,h:hb}
          if(!occupied.some(b=>touches(b,box))){rect=box;break}
        }
      }
      rect??={x:homeX,y:homeY,w,h:hb}
      occupied.push(rect);placed.push({el,rect,px,py,off,exit:t.kind==='exit'})
    }
    for(const {el,rect,px,py,off,exit} of placed){
      const {x,y,w,h}=rect
      changes(el,'left',pixel(x))
      changes(el,'top',pixel(y))
      if(!off){
        const dx=px-x-w/2,dy=py-y-(exit?0:h)
        el.style.setProperty('--rod',pixel(Math.hypot(dx,dy)))
        el.style.setProperty('--tilt',Math.atan2(dy,dx).toFixed(3)+'rad')
      }
    }
  }
  return {layout}
}
