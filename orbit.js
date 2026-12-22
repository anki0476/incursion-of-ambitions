// Distances in world units. Age zero is first contact, in seconds.
import * as T from 'three'
export const radius=4.25, approach=2.45, aftermath=4.35
export const V=(...v)=>new T.Vector3(...v)
export const ease=T.MathUtils.smoothstep
const angle=.344
export function direction(aspect){
  const a=.094+1.39*(1-ease(aspect,.49,1.48))
  return V(Math.cos(a),Math.sin(a)*Math.cos(angle),-Math.sin(a)*Math.sin(angle))
}
export function span(age){
  return radius+2.14*Math.max(0,-age/approach)**.86-.65*ease(age,0,.56)+1.54*ease(age,.65,4.7)
}
export function frame(aspect,age,animate=false){
  const axis=direction(aspect)
  const push=animate?ease(age,-approach,.12)-ease(age,.19,2.4):0
  const pull=animate?ease(age,.33,3.6):0
  const distance=25.6-2.35*push+3*pull
  const turn=animate?.108*Math.sin(age*.82)-.049:0
  const eye=V(Math.sin(turn)*distance,Math.sin(angle)*distance+.07,Math.cos(turn)*Math.cos(angle)*distance)
  const aim=V(0,.07,0)
  const half=Math.max(6.82+axis.y*5.8,(5.05+axis.x*6.56+axis.y*.46)/aspect)
  const fov=360/Math.PI*Math.atan(half/25.6)
  return [eye,aim,fov]
}
export function impactCamera(camera,target,age,quiet){
  const [eye,aim,fov]=frame(camera.aspect,age,!quiet)
  const kick=!quiet&&age>=0?.192*Math.exp(-3.3*age):0
  aim.x+=kick*Math.sin(age*60);aim.y+=kick*.61*Math.cos(age*41)
  target.copy(aim)
  camera.position.copy(eye);camera.lookAt(target)
  camera.fov=fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
export const orbitalViews=[
  {name:'Incursion',scene:'impact',pair:[4,6]},
  {name:'First contact',scene:'impact',pair:[4,6],age:.36},
  {name:'The fault line',scene:'impact',pair:[0,1],age:1.36},
  {name:'A world saved',scene:'impact',pair:[2,3],age:2.42,loss:[3]},
  {name:'Studio coast',scene:'impact',pair:[4,6],age:-1.9,camera:[[-13.5,6.1,7.7],[-6.32,.98,1.4],42,1.28]},
  {name:'Night side',scene:'impact',pair:[0,3],age:-1.55,camera:[[5,-8,-24],[0,.5,0],34,1.59]}
]
