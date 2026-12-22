import {V,ease,radius} from 'orbit'
import {worlds} from 'director'

const inks=['#73dcff','#b6abff','#ff9d79','#ffdc76','#ffaded',null,'#74efda']
export function planetTags(camera){
  const plane=document.createElement('div')
  plane.className='planetTags'
  document.body.append(plane)
  const tags=[0,1].map(()=>{
    const el=document.createElement('div')
    el.className='planetTag'
    plane.append(el)
    return el
  })
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const project=V()
  return (pair,centers,age,loss)=>{
    camera.updateMatrixWorld()
    const w=innerWidth,h=innerHeight
    const focal=h*.5/Math.tan(camera.fov*Math.PI/360)
    const marks=centers.map(p=>{
      const depth=-project.copy(p).applyMatrix4(camera.matrixWorldInverse).z
      project.copy(p).project(camera)
      return {x:(1+project.x)*w*.5,y:(1-project.y)*h*.5,r:radius*focal/depth,depth}
    })
    const stack=Math.abs(marks[1].x-marks[0].x)<Math.max(158,Math.abs(marks[1].y-marks[0].y)*.58)
    for(let j=0;j<2;j++){
      const el=tags[j],i=pair[j],saved=!loss.includes(i)
      const {x,y,r,depth}=marks[j]
      const side=x<w*.5?-1:1
      const lower=stack&&y>h*.5
      const label=worlds[i].place
      if(el.textContent!==label)el.textContent=label
      el.style.setProperty('--ink',saved?'#70ffdc':inks[i])
      const dx=stack?0:side*.39*r
      const width=el.offsetWidth
      const left=clamp(x+dx,width*.5+9,w-width*.5-9)
      const foot=window.playMode?88:67
      const top=lower?clamp(y+r*1.065+28,24,h-foot):clamp(y-r*(stack?1.07:1.042)-36,26,h-foot)
      const hide=depth<0||x<-r*.42||x>w+.42*r||y<-.29*r||y>h+.29*r||r>h*1.17||Math.abs(x-w*.5)>w*.58
      el.classList.toggle('below',lower)
      el.style.opacity=hide?0:saved?1:1-ease(age,2.55,3.04)
      el.style.transform='translate('+Math.round(left-width*.5)+'px,'+Math.round(top-el.offsetHeight*.5)+'px)'
    }
  }
}
