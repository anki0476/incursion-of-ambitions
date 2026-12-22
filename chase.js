import * as T from 'three'
import {locationY} from 'walk'
import {clamp} from 'core'

// Open a soft-edged window only through foreground geometry obscuring the player.
// This keeps the roofs intact in the overview, and leaves the collision map unchanged.
const windowAt={value:new T.Vector4(0,0,0,0)},adapted=new WeakSet()
function prepare(root){
 if(root.userData.prepared)return
 root.userData.prepared=true
 root.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m||adapted.has(m)||(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial))return
   adapted.add(m)
   const previous=m.onBeforeCompile,id=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>id+'-foreground'
   m.onBeforeCompile=function(s,r){
     previous.call(this,s,r)
     s.uniforms.windowAt=windowAt
     s.fragmentShader='uniform vec4 windowAt;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(windowAt.w*gl_FragCoord.w>1.) {
         float gap=distance(gl_FragCoord.xy,windowAt.xy)/windowAt.z;
         float paper=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
         if(paper>smoothstep(.60,1.,gap))discard;
       }`)
   }
   m.needsUpdate=true
 })
}
const initial={campus:-.571,dormitory:-.871,plaza:-.668,arena:.271,district:.395,sports:.312,labs:-.232}
export function chase(renderer,camera,angle,target){
 let yaw=0,slope=.609,tracking=false
 const savedWindow=new T.Vector4()
 const start=new T.Vector3(),aim=new T.Vector3(),frame=new T.Vector2()
 return {
   attach(root,map){
     windowAt.value.w=0
     if(initial[map]==null)return
     prepare(root)
     yaw=initial[map];slope=.609
   },
   reset(){windowAt.value.w=0},
   reveal(center,focus){
     savedWindow.copy(windowAt.value)
     renderer.getDrawingBufferSize(frame)
     start.copy(center).applyMatrix4(camera.matrixWorldInverse)
     const depth=-start.z
     start.applyMatrix4(camera.projectionMatrix)
     const r=frame.y*(.29+.11*focus)
     windowAt.value.set((start.x+1)*frame.x*.5,(start.y+1)*frame.y*.5,r,depth-1.15)
   },
   restore(){windowAt.value.copy(savedWindow)},
   orbit(dx,dy){
     yaw-=dx*.006
     slope=clamp(slope+dy*.004,.286,1.304)
   },
   aim(map,pos,zoom,dt=0){
     const [x,z]=pos,h=locationY(map,x,z),a=Math.sin(yaw),b=Math.cos(yaw)
     const aspect=innerWidth/innerHeight
     const radius=(map==='dormitory'?13.79:15.316)*Math.max(1,Math.sqrt(.969/aspect))/zoom
     const lead=radius*.111
     aim.set(x-lead*a,h+.625,z-lead*b)
     tracking=!!dt&&target.distanceToSquared(aim)>.00002
     if(tracking)target.lerp(aim,1-Math.exp(-dt*18))
     else target.copy(aim)
     angle.set(a*Math.cos(slope),Math.sin(slope),b*Math.cos(slope)).multiplyScalar(radius)
     camera.position.copy(target).add(angle)
     camera.aspect=aspect;camera.fov=37.25
     camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
     // Project the character's torso into physical render pixels, independent of DPR.
     renderer.getDrawingBufferSize(frame)
     start.set(x,h+.716,z).applyMatrix4(camera.matrixWorldInverse)
     const depth=-start.z
     start.applyMatrix4(camera.projectionMatrix)
     windowAt.value.set((start.x+1)*frame.x*.5,(start.y+1)*frame.y*.5,frame.y*1.85/depth,depth-1.038)
     return tracking
   }
 }
}
