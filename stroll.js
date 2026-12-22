import * as T from 'three'
import {Ctx,group,mat} from 'kit'
import {person} from 'quad'
import {walkable,locationY} from 'walk'
import {isolated,random,pi} from 'studio'

const fair=[
 [-6.071,1.453,-6.032,6.419],[3.21,7.311,8.205,3.247],
 [-2.882,8.073,2.67,8.073],[7.65,8.313,7.65,15.398],
 [-7.65,9.314,-7.65,15.538],[-5.267,7.839,-1.357,4.858]
]
const promenades={
   dormitory:[[-7.621,6.51,-7.621,-6.83],[-6.803,10.54,.327,10.54],[8.433,-3.114,8.433,10.123],[-6.47,-6.83,6.623,-6.83]],
   campus:[[-4.131,3.58,-4.131,9.04],[-1.65,10.225,-1.65,15.068],[.681,6.408,7.125,6.408],[-5.333,2.354,2.656,2.354]],
   plaza:[[-.964,10.896,-.964,16.352],[-7.156,3.951,-2.817,3.951],[-3.284,.475,4.339,.467],[1.814,2.95,1.814,8.551]],
   arena:fair,district:fair,
   labs:[[-3.719,4.88,-1.88,10.258],[.995,8.915,4.022,5.316],[-4.825,5.183,3.174,5.183],[7.673,10.722,11.23,13.476]],
   sports:[[-7.587,5.85,-.4,12.79],[-4.624,10.918,5.843,10.918],[2.829,10.575,8.847,4.081],[-5.884,7.548,-11.38,1.252]]
}
// Trim the suggested walk to its longest unobstructed stretch.
function path(map,[x,z,u,v]){
 const steps=Math.ceil(Math.hypot(u-x,v-z)*30)
 let first=0,best=0,start=0
 for(let j=0;j<=steps;j++){
   if(!walkable(map,x+(u-x)*j/steps,z+(v-z)*j/steps))first=j+1
   if(j-first>best){start=first;best=j-first}
 }
 if(best<59)return
 return [x+(u-x)*start/steps,z+(v-z)*start/steps,(u-x)*best/steps,(v-z)*best/steps]
}
const cloth=mat(0xffffff,{vertexColors:true})
const contact=new T.MeshBasicMaterial({color:0x281b27,transparent:true,opacity:.29,depthWrite:false})
const disc=new T.CircleGeometry(.142,12)
function student(root,map,[x,z,dx,dz],j){
 const node=group(root)
 node.scale.setScalar(1.347+random()*.189)
 const shadow=new T.Mesh(disc,contact)
 shadow.rotation.x=-pi/2;shadow.position.y=.017;node.add(shadow)
 const parts=[]
 // Batch each articulated piece separately so a walking student takes five draws.
 function piece(height){
   const shapes=[]
   const ctx=new Ctx({add(geo,m,pose){
     const g=geo.index?geo.toNonIndexed():geo.clone()
     g.applyMatrix4(pose);g.translate(0,-height,0)
     const tint=new T.Color(m.color??m)
     const colors=new Float32Array(g.attributes.position.count*3)
     for(let k=0;k<colors.length;k+=3)tint.toArray(colors,k)
     g.setAttribute('color',new T.BufferAttribute(colors,3))
     g.deleteAttribute('uv')
     shapes.push(g)
   }})
   parts.push(()=>{
     const mesh=new T.Mesh(T.mergeGeometries(shapes,false),cloth)
     mesh.position.y=height;node.add(mesh)
     mesh.raycast=()=>{}
     return mesh
   })
   return ctx
 }
 const torso=piece(0),arms=[piece(.331),piece(.331)],legs=[piece(.21),piece(.21)]
 person(torso,0,0,1,{arms,legs,style:(j+map.length)%9})
 const [body,left,right,foot,other]=parts.map(fn=>fn())
 shadow.raycast=()=>{}
 const len=Math.hypot(dx,dz),duration=len/(.693+random()*.319),wait=1.315
 const phase=(duration+wait)*random()*2
 return t=>{
   const q=(t+phase)%(2*(duration+wait))
   const back=q>=duration+wait,progress=q%(duration+wait)
   const f=Math.min(progress/duration,1),u=back?1-f:f
   const X=x+dx*u,Z=z+dz*u
   node.position.set(X,locationY(map,X,Z),Z)
   node.rotation.y=Math.atan2(dx,dz)+pi*((back?1:0)+Math.max(0,(progress-duration)/wait))
   const step=Math.sin(f*len*11)*Math.min(1,Math.min(f,1-f)*len*6)
   body.position.y=Math.abs(step)*.013
   foot.rotation.x=right.rotation.x=.456*step
   other.rotation.x=left.rotation.x=-.456*step
 }
}
export function passingStudents(root,map){
 const walkers=isolated(51607+map.length,()=>promenades[map].map(pair=>path(map,pair)).filter(Boolean).slice(0,4).map((p,j)=>student(root,map,p,j)))
 return t=>{for(const tick of walkers)tick(t)}
}
