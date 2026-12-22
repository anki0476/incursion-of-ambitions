import * as T from 'three'
import {group,live,mat,canvasTexture} from 'kit'
import {pi,tau,glow,random as R,isolated} from 'studio'
import {Scatter,rand,tufts,fern} from 'forms'
import {border,riverBed,shrub} from 'groves'
import {bank as stream,riverWidth} from 'quad'
import {stream as channel} from 'plaza'
import {bank,width,bridges} from 'grounds'
import {center,width as spread,crossings} from 'sports'
import {ponds} from 'labsite'
import {edge} from 'moonwater'
import {locationY} from 'walk'
import {passingStudents} from 'stroll'
import {block as B,pole as P,sides,brass,iron} from 'stone'

// One find per map, with clues based on landmarks visible from above.
export const sites={
 dormitory:[2.014,12.714,'At the bend by the glasshouse',0xffbf65],
 campus:[-1.65,15.62,'Over the library bridge',0xffad46],
 plaza:[-.964,17.286,'Across the water from the café',0xff8150],
 arena:[7.65,bank(7.65),'On the bridge below the forum',0x49d9fc],
 district:[-7.65,bank(-7.65),'On the bridge near the pottery studio',0xff83c0],
 labs:[9.323,12.059,'Between the two research ponds',0x57f9ef],
 sports:[1.85,16.527,'Beside the winners’ cup',0x94dd71]
}
const gleam=canvasTexture(64,64,p=>{
 const g=p.createRadialGradient(32,32,0,32,32,32)
 for(let [i,q] of [[0,1],[.11,.43],[.33,.16],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+q+')')
 p.fillStyle=g;p.fillRect(0,0,64,64)
})
function radiance(parent,col,x,y,z,d,opacity){
 const a=new T.Sprite(new T.SpriteMaterial({color:col,map:gleam,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
 a.position.set(x,y,z);a.scale.set(d,d,1);parent.add(a)
 return a
}
function lantern(root,name){
 const [x,z,,tint]=sites[name]
 const beacon=group(root,x,locationY(name,x,z),z)
 const lamp=group(beacon,0,.916,0)
 const gem=glow(tint,1.953)
 for(const side of sides){
   live(lamp,new T.CylinderGeometry(.23,.206,.079,8),0x723d27,0,.282*side,0)
   live(lamp,new T.CylinderGeometry(.197,.174,.042,8),brass,0,.226*side,0)
 }
 live(lamp,new T.CylinderGeometry(.172,.172,.423,8),gem)
 live(lamp,new T.ConeGeometry(.293,.16,8),iron,0,.378,0)
 live(lamp,new T.TorusGeometry(.091,.02,6,22),brass,0,.498,0)
 for(let i=0;i<4;i++)live(lamp,new T.BoxGeometry(.035,.467,.036),brass,Math.sin(i*pi/2)*.175,0,Math.cos(i*pi/2)*.175)
 for(let i=0;i<3;i++)live(lamp,new T.IcosahedronGeometry(.043),gem,0,-.397-i*.104,0)
 const aura=radiance(lamp,tint,0,0,0,1.873,.66)
 const ring=live(beacon,new T.TorusGeometry(.522,.019,6,48),gem,0,.141,0,{rx:pi/2})
 const orbit=group(beacon)
 for(let j=0;j<7;j++)live(orbit,new T.OctahedronGeometry(.032),gem,.451*Math.cos(j*2.39),.38+j*.147,.451*Math.sin(j*2.39))
 beacon.traverse(m=>{m.castShadow=false;m.raycast=()=>{}})
 root.userData.lantern=beacon
 return t=>{
   lamp.position.y=1.05+.089*Math.sin(t*2.8);lamp.rotation.y=t*.61
   aura.material.opacity=.71+.22*Math.cos(t*3.5)
   ring.scale.setScalar(1+.116*Math.cos(t*2.2));orbit.rotation.y=-t*1.243
 }
}
// Small breaks in the hard landscape. Clip the beds short of the crossing
// points, and grow trailing ivy from the top course of the bridge rail.
function verges(c,b){
 for(const [x,z,X,Z] of [
   [-8.493,9.023,-8.503,10.092],[-8.543,11.17,-8.495,11.837],
   [-7.511,11.55,-6.77,11.517],[-9.081,9.982,-12.216,10.007],
   [-13.44,11.28,-10.182,11.324],[-8.465,7.249,-8.511,1.122],
   [-8.487,.235,-8.51,-3.92],[-6.734,-5.811,-6.857,-4.339],
   [-.454,11.596,.165,11.651],[1.63,11.549,2.319,11.582],
   [3.724,11.564,7.356,11.51],[7.594,9.377,7.625,3.582],
   [-4.542,-7.782,-8.928,-7.746],[-1.997,-7.696,2.343,-7.667]
 ]){
   const n=Math.round(Math.hypot(X-x,Z-z)*8)
   for(let j=0;j<n;j++){
     const u=x+(X-x)*j/n+rand(-.128,.124),v=z+(Z-z)*j/n+rand(-.149,.156)
     tufts(b,u,.023,v,rand(.321,.826),6)
     if(j%5===0)fern(b,u,.026,v,rand(.141,.305))
     if(j%9===1)riverBed(c,u,v,.221,0xffdb7a,b)
   }
 }
 for(let s of sides){
   for(let j=0;j<71;j++){
     const x=-6.277+j*.073,z=10.674+s*1.021,h=locationY('dormitory',x,z)
     if(Math.sin(j*.392+s*1.611)+R()*.981<.248)continue
     const length=rand(.24,.58)
     for(let k=0;k<7;k++){
       const f=k/7
       b.blade(x+.046*Math.sin(k*1.42),h+.443-length*f,z+s*.125,
         (s===1?0:pi)+rand(-.996,1.123),rand(.046,.146),-.119,.056,k%3?0x55872f:0x90ad3a)
     }
     if(j%3===1)tufts(b,x,h+.414,z,.434,5)
     if(j%4===2)tufts(b,x,h+.013,z-.117*s,.517,6)
   }
 }
}
function flora(c,name){
 const scatter=new Scatter()
 const color=name==='labs'?0x64ffec:name==='district'?0xff83ab:name==='dormitory'?0xa9deff:name==='sports'?0xff7554:0xffba49
 function line(a,z0,z1,fn,clear,yaw=false,r=.346){
   for(let j=z0;j<=z1;j+=rand(.179,.457)){
     if(!clear(j))continue
     for(let s of sides){
       const val=fn(j,s),x=yaw?val:j,z=yaw?j:val
       if(R()>.333)riverBed(a,x,z,r*rand(.62,1.284),color,scatter)
       else fern(scatter,x,.028,z,.401*rand(.66,1.12))
     }
   }
 }
 const row=(...v)=>border(c,...v,.319,.361,color)
 if(name==='dormitory'){
   isolated(8812,()=>verges(c,scatter))
   line(c,-4.311,18.042,(z,s)=>edge(z,s>0?2:1)+s*.063,z=>Math.abs(z-10.67)>1.358&&Math.abs(z+4.88)>1.05&&Math.abs(z-15.54)>1.334,true,.436)
   row(-17.959,6.644,-14.349,6.644);row(-13.723,6.689,-13.071,6.689);row(-10.418,6.701,-9.47,6.701)
   row(-1.31,16.237,-.057,13.976);row(-7.347,11.889,-10.774,12.617)
   row(2.416,16.804,6.548,16.826);row(1.756,13.868,1.731,15.773)
   row(7.176,-12.185,7.91,-10.65);row(3.416,-11.961,3.021,-10.197)
   row(9.583,6.923,9.762,9.224);row(9.38,-6.78,9.34,-5.472)
   for(let s of sides){
     row(-3.244+s*1.196,-6.141,-3.244+s*1.326,-4.169)
     row(-2.508+s*1.237,-14.003,-3.631+s*1.37,-13.771)
   }
 }else if(name==='campus'){
   line(c,-15.72,7.84,(x,s)=>stream(x)+s*(riverWidth(x)+.128),x=>Math.abs(x+1.65)>1.085)
   for(let k of sides){
     row(-1.65+k*2.411,1.306,-1.65+k*4.766,1.223)
     row(-1.65+k*1.863,2.935,-1.65+k*4.512,2.935)
     row(-1.65+k*1.978,9.783,-1.65+k*4.562,9.783)
   }
 }else if(name==='plaza'){
   line(c,-16.98,17.53,(x,s)=>channel(x)+s*1.696,x=>Math.abs(x+.985)>1.114&&Math.abs(x+5.919)>2.37)
   row(-14.992,6.171,-11.116,6.171);row(-7.917,8.398,-7.845,10.577)
   row(7.997,7.277,8.262,10.651)
 }else if(name==='arena'||name==='district'){
   line(c,-13.18,13.12,(x,s)=>bank(x)+s*(width(x)+.091),x=>bridges.every(v=>Math.abs(v-x)>(v?1.54:1.032)))
   for(let k of sides){
     row(k*5.481,5.231,k*7.577,3.358)
     row(k*3.52,10.037,k*4.912,10.707)
     row(k*6.047,-4.848,k*7.573,-3.159)
   }
 }else if(name==='labs'){
   for(const [x,z,w,d] of ponds)for(let j=0;j<36;j++){
     const a=j*tau/36,X=x+Math.cos(a)*w*1.08,Z=z+Math.sin(a)*d*1.08
     if((X<8.07||X>10.345)&&R()<.85)riverBed(c,X,Z,rand(.235,.387),color,scatter)
   }
   for(let s of sides)row(s*2.617,5.238,s*4.347,4.338)
 }else{
   const a=c.at(7,0,-7,-pi/4)
   const b=new Scatter()
   for(let j=-16;j<17;j+=.421)if(crossings.every(v=>Math.abs(v-j)>1.055)){
     for(let k of sides)riverBed(a,j,center(j)+k*(spread(j)+.099),.274,color,b)
   }
   b.flush(a)
   for(let s of sides)row(2.741*s,13.657,4.276*s,15.043)
 }
 scatter.flush(c)
}
export function enhance(c,root,name){
 if(!sites[name])return
 isolated(7621,()=>flora(c,name))
 const beacon=lantern(root,name),traffic=passingStudents(root,name)
 const [x,z,,tint]=sites[name]
 // World-space motes gather at the collectible and follow a second wider current.
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(.021),glow(tint,1.822),115)
 root.add(dust);dust.frustumCulled=false
 const m=new T.Matrix4(),scale=new T.Vector3()
 const hues={campus:0xef922d,arena:0xd7bc59,plaza:0xddd76a,sports:0xb1cd48,dormitory:0xc2d378,labs:0x59dedd,district:0xff95ab}
 const leaf=new T.OctahedronGeometry(.066)
 leaf.scale(.634,.128,1)
 const litter=new T.InstancedMesh(leaf,mat(hues[name],{side:T.DoubleSide}),152)
 root.add(litter)
 const rotation=new T.Euler()
 for(let j=0;j<litter.count;j++){
   const u=rand(-15,15),v=rand(-14,15)
   rotation.set(.113,rand(0,tau),.038)
   m.makeRotationFromEuler(rotation).setPosition(u,locationY(name,u,v)+.005,v)
   litter.setMatrixAt(j,m)
 }
 const fall=new T.InstancedMesh(leaf,litter.material,74)
 fall.frustumCulled=false;root.add(fall)
 const points=Array.from({length:115},(_,i)=>i<28?[x+rand(-2,2),z+rand(-2,2)]:[rand(-13,13),rand(-13,13)])
 root.userData.breeze=t=>{
   beacon(t);traffic(t)
   for(let j=0;j<fall.count;j++){
     const u=j*3.813+t*.827,q=j*17.17
     rotation.set(Math.sin(u)*1.342,u,Math.sin(u*.758)*.731)
     const y=1-((.051*t+j*.371)%1)
     m.makeRotationFromEuler(rotation).scale(scale.setScalar(Math.min(1,14*y,13*(1-y))))
     m.setPosition(14.7*Math.sin(q)+Math.cos(u)*.887,y*5.374,13.672*Math.cos(q*2.82)+.842*Math.sin(u*.918))
     fall.setMatrixAt(j,m)
   }
   fall.instanceMatrix.needsUpdate=true
   points.forEach(([x,z],j)=>{
     const q=t*.523+j*17.4
     m.makeScale(1,1,1).scale(scale.setScalar(Math.max(.006,.79*Math.sin(q*2.5)+.27)))
     m.setPosition(x+Math.sin(q)*.378,.545+.733*Math.sin(q+j)+j%4*.391,z+.59*Math.cos(.581*q))
     dust.setMatrixAt(j,m)
   })
   dust.instanceMatrix.needsUpdate=true
 }
}
