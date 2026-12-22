import * as T from 'three'
import {group,live,rbox} from 'kit'
import {glow} from 'studio'
import {locationY} from 'walk'

// Every part lives in the scene depth buffer, including the destination trail and ground marker.
export function traveler(world){
 const root=group(world),body=group(root),chest=group(body,0,.333,0)
 const ivory=0xfff4d8,ink=0x192239,red=0xf44927,blue=0x23659c,leather=0x482d37
 const solid=(a,x,y,z,w,h,d,m,r=.013)=>live(a,rbox(w,h,d,r),m,x,y,z)
 const gold=glow(0xffd454,1.25)
 const arms=[],legs=[]
 for(const k of [-1,1]){
   const leg=group(body,k*.091,.341,0)
   solid(leg,0,-.138,0,.143,.279,.168,ink)
   solid(leg,0,-.285,.034,.167,.108,.238,leather)
   solid(leg,0,-.321,.035,.17,.035,.237,0x152031)
   legs.push(leg)
   const arm=group(chest,k*.203,.308,0)
   solid(arm,0,-.132,0,.124,.266,.161,blue)
   solid(arm,0,-.258,0,.12,.105,.138,ink)
   solid(arm,0,-.18,0,.124,.055,.167,0x7ba1bb)
   arms.push(arm)
 }
 solid(chest,0,.17,0,.336,.371,.229,blue,.028)
 solid(chest,0,.061,0,.36,.055,.253,leather)
 solid(chest,0,.071,.13,.072,.072,.022,0xffc56e)
 // Folded satchel, shoulder straps, brass buckle and stitched edging.
 solid(chest,0,.172,-.159,.298,.275,.146,0x854126,.027)
 solid(chest,0,.24,-.199,.305,.117,.102,0xc47235,.019)
 solid(chest,0,.161,-.243,.044,.119,.023,leather)
 solid(chest,0,.166,-.255,.061,.049,.013,0xffd365,.006)
 for(const s of [-1,1]){
   solid(chest,.122*s,.215,.112,.033,.248,.025,leather)
   solid(chest,.122*s,.185,.129,.038,.033,.018,0xffd369)
   solid(chest,.122*s,.109,-.233,.012,.101,.009,0xffbc60)
   solid(legs[s<0?0:1],0,-.235,.017,.157,.036,.177,0xc26939)
 }
 solid(chest,0,.358,0,.413,.114,.312,red,.031)
 solid(chest,0,.578,0,.382,.357,.324,ink,.046)
 for(const k of [-1,1])solid(chest,k*.079,.545,.165,.04,.073,.025,glow(0xb7f6ff,1.04))
 solid(chest,0,.733,-.024,.491,.238,.456,ivory,.052)
 solid(chest,0,.574,-.132,.421,.239,.211,ivory,.04)
 for(let k=-2;k<=2;k++){
   solid(chest,k*.101,.657+(k===-1?.05:0),.147,.102,.112+.031*Math.cos(k*4),.168,ivory).rotation.z=.21
   solid(chest,k*.087,.847-.011*k*k,-.024,.109,.119,.266,ivory).rotation.z=-.38
 }
 const scarf=group(chest,-.083,.372,-.101)
 solid(scarf,0,0,-.192,.156,.056,.385,red)
 solid(scarf,0,0,-.411,.16,.058,.065,ivory)
 const tray=group(chest,0,.304,.328)
 solid(tray,0,0,0,.694,.045,.358,0xdd783d)
 solid(tray,0,.022,0,.659,.018,.323,ivory)
 const dishes=[],drinks=[]
 for(const s of [-1,1]){
   const box=group(tray,s*.109,.04,.022)
   solid(box,0,.046,0,.189,.093,.213,0xfff3cf)
   solid(box,0,.103,0,.195,.033,.226,s===1?0x43a463:0xfa9144)
   dishes.push(box)
   const mug=group(tray,s*.269,.034,-.027)
   live(mug,new T.CylinderGeometry(.059,.044,.152,12),0x904735,0,.076,0)
   live(mug,new T.CylinderGeometry(.064,.066,.029,12),ivory,0,.162,0)
   drinks.push(mug)
 }
 const floating=live(root,new T.ConeGeometry(.145,.215,4),gold,0,1.491,0,{rz:Math.PI})
 const ring=live(root,new T.TorusGeometry(.391,.022,6,40),gold,0,.036,0,{rx:Math.PI/2})
 floating.castShadow=ring.castShadow=false
 const shade=live(root,new T.CircleGeometry(.29,20),new T.MeshBasicMaterial({color:0x282336,opacity:.42,transparent:true,depthWrite:false}),0,.016,0,{rx:-Math.PI/2})
 shade.castShadow=false
 const marks=new T.InstancedMesh(new T.SphereGeometry(.054,8,5),glow(0xffedb1,.66),160)
 marks.frustumCulled=false;world.add(marks)
 const transform=new T.Matrix4()
 const outline=new T.ShaderMaterial({
   transparent:true,blending:T.NoBlending,
   vertexShader:`varying vec3 n; varying float h;
     void main(){
       n=normalMatrix*normal;
       vec4 point=modelMatrix*vec4(position,1.);
       h=point.y;
       gl_Position=projectionMatrix*viewMatrix*point;
     }`,
   fragmentShader:`varying vec3 n;varying float h;
     void main(){
       float rim=1.-abs(normalize(n).z);
       float band=smoothstep(.72,.98,sin(59.*h));
       vec3 c=mix(vec3(.008,.022,.15),vec3(.26,1.95,4.7),pow(rim,2.5)+.132*band);
       gl_FragColor=vec4(c,0.);
     }`
 })
 const surfaces=[]
 body.traverse(o=>{if(o.isMesh)surfaces.push([o,o.material])})
 let charged=false
 let heading=-.411,prevTime=0,previous='',stride=0
 function update(map,pos,path,t,moving,travel,order){
   marks.count=0
   root.visible=map!=='impact'
   if(!root.visible)return
   const [x,z]=pos,h=locationY(map,x,z)
   const dx=x-root.position.x,dz=z-root.position.z
   const dt=Math.min(.12,t-prevTime);prevTime=t
   if(previous!==map)body.rotation.y=heading=-.3
   else if(moving&&Math.hypot(dx,dz)>.001){
      heading=Math.atan2(dx,dz)
      stride+=Math.hypot(dx,dz)*5.12
   }
   previous=map
   const turn=heading-body.rotation.y
   body.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*21))
   root.position.set(x,h,z)
   const outdoors=map==='campus'||map==='plaza'||map==='arena'||map==='district'||map==='dormitory'||map==='labs'||map==='sports'
   const scale=outdoors?1.04:.83
   const jump=travel?.pulse
   if(charged!==!!jump?.lit){
     charged=!!jump?.lit
     for(const [part,m] of surfaces){
       part.material=charged?outline:m
       part.renderOrder=charged?12:0
     }
   }
   ring.visible=!jump
   floating.visible=false
   body.visible=!jump||jump.show
   shade.visible=body.visible
   body.position.y=jump ? jump.lift*.212 : 0
   body.scale.setScalar(scale*(travel&&!jump?Math.max(.01,Math.min(1,Math.abs(travel.t-.24)*5)):1))
   const sway=moving?Math.sin(stride):0
   chest.position.y=.333+(moving?.044*Math.abs(sway):.009*Math.sin(t*3))
   chest.rotation.x=moving?.107:.015
   chest.rotation.y=-sway*.095
   scarf.rotation.y=.064+.12*Math.sin(4*t)+.117*sway
   legs[0].rotation.x=arms[1].rotation.x=sway*.55
   legs[1].rotation.x=arms[0].rotation.x=-sway*.55
   tray.visible=!!order&&(order.tray.length>0||order.lunch.has(1))&&!order.lunch.has(2)
   arms[0].rotation.z=jump?-.67*jump.charge:0
   arms[1].rotation.z=-arms[0].rotation.z
   if(tray.visible){
     for(let n=0;n<2;n++){
       arms[n].rotation.x=-1.421
       dishes[n].visible=order.tray.length>n
       drinks[n].visible=order.lunch.has(1)
     }
   }
   scarf.rotation.x=moving?.081+.151*sway:-.302+.052*Math.sin(4*t)
   floating.position.y=scale*(1.532+.041*Math.sin(t*3))
   floating.rotation.y=t*1.524
   ring.scale.setScalar(scale)
   let start=pos
   for(const end of path){
     const length=Math.hypot(end[0]-start[0],end[1]-start[1])
     for(let j=.26;j<length&&marks.count<160;j+=.253){
       const u=start[0]+(end[0]-start[0])*j/length,v=start[1]+(end[1]-start[1])*j/length
       marks.setMatrixAt(marks.count++,transform.makeTranslation(u,locationY(map,u,v)+.05,v))
     }
     start=end
   }
   marks.instanceMatrix.needsUpdate=true
 }
 function tableau(x,t,scale){
   root.position.set(x,0,0)
   body.scale.setScalar(scale)
   body.rotation.y=2.594
   chest.position.y=.341+.012*Math.sin(t*1.84)
   chest.rotation.x=-.119
   scarf.rotation.y=1.003+.164*Math.sin(t*1.91)
   scarf.rotation.x=.17+.16*Math.cos(t*2.31)
   scarf.scale.z=2.09
   floating.visible=ring.visible=tray.visible=false
   legs[0].rotation.x=.164;legs[1].rotation.x=-.16
   arms[0].rotation.z=-.19;arms[1].rotation.z=.19
   marks.count=0
 }
 return {root,update,tableau}
}
