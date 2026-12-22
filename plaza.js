import {surface} from 'current'
import * as T from 'three'
import {mat,canvasTexture,live,group} from 'kit'
import {pi,tau,random,pick,tube,flower,plant,letters} from 'studio'
import {block as B,pole as P,slab,roof,sides,light,shade,iron,oak,pane,brass,lamp,path} from 'stone'
import {tree,bench,hedge,lightpost,person,ground,fountain} from 'quad'
import {hallModel,cafe,greenhouse,vendor,pergola,rail,table,pot,awning,inset,cup,windowGlass,cream,moss,terracotta,apricot,gold,wood,espresso,ink} from 'market'
export const hall=[1.75,-7.61],coffee=[5.094,8.313],deck=[-5.91,12.348],spring=[-2.684,2.8]
export const dinnerTables=[
 [-5.12,-1.652,moss],[-3.19,-1.559,apricot],[-1.276,-1.47,moss],
 [4.97,-1.675,apricot],[6.94,-1.612,moss],[8.932,-1.57,gold],[5.16,.587,moss],[7.35,.59,apricot],[9.547,.625,moss],
 [-13.851,-2.755,gold],[-11.398,-2.572,moss],[-15.78,-2.83],[-15.731,-.417],[-13.612,-.606],[-11.467,-.371],
 [-11.462,6.426,gold],[-14.821,6.767],[-15.73,3.594],[-10.61,3.615],[-6.677,-10.956,gold],[-8.346,-9.61,apricot]
]
const colors=[terracotta,moss,0x724535,0xe7b760,0x4b9fbd]
const kiosks=[]
for(let k=0;k<4;k++)kiosks.push([-4.61+k*2.358,-14.572,0,colors[k]])
for(let k=0;k<2;k++)kiosks.push([11.8+k*2.34,-7.34,0,colors[2*k]])
for(let k=0;k<5;k++)kiosks.push([15.436,-3.086+k*2.211,-pi/2,colors[(k+1)%5]])
kiosks.push([-9.09,-12.284,.052,colors[2]],[11.891,9.307,-pi/2,colors[2]])
const picnic=[[12.127,-2.962],[12.092,1.525]]
const hedges=[[-16.562,.883,-12.32,.883],[-16.682,-3.884,-16.682,.852],[-15.69,7.863,-12.473,7.863],[-16.33,3.014,-16.33,7.943],[-9.789,4.516,-9.789,6.358],[-16.03,2.421,-13.62,2.421],[10.682,1.82,10.694,3.699],[-9.78,-4.899,-9.78,-2.946],[-8.377,-14.01,-8.377,-11.234],[.738,6.044,.738,8.946],[14.427,8.258,15.971,8.258]]
export const plazaBlocks=[
 [hall[0],hall[1],15.762,6.433],[hall[0],-3.663,4.69,1.622],[hall[0],-2.541,4.333,1.029],
 [-3.21,-3.648,5.601,1.483],[6.74,-3.648,5.601,1.483],
 [-12.606,-6.296,4.11,2.619],[-12.989,4.664,4.349,2.604],
 [deck[0],deck[1],5.337,4.076],[13.347,6.13,1.684,3.121],
 [-10.211,10.01,2.816,.612],[-13.516,9.173,2.62,.613],
 ...picnic.map(([x,z])=>[x,z,3.35,2.489]),
 ...kiosks.map(([x,z,r])=>[x,z,r?1.62:1.939,r?1.939:1.62]),
 ...dinnerTables.map(([x,z])=>[x,z,1.347,1.347]),
 ...sides.flatMap(k=>[[spring[0]+k*3.262,spring[1],.661,4.108],[spring[0],spring[1]+k*3.259,4.108,.637],
   [coffee[0]+k*3.701,coffee[1],1.214,1.214],[coffee[0],coffee[1]+k*3.701,1.214,1.214]]),
 ...hedges.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,Math.abs(x-u)+.256,Math.abs(z-v)+.256]),
 ...sides.map(k=>[-.98+k*.884,14.383,.215,6.174])
]
export const stream=x=>14.319+.434*Math.sin((x+1)*.506)-.21*Math.sin(x*1.09)
function river(c){
 for(const [r,y,m] of [[1.918,.009,0xe2c48e],[1.632,.047,0x76c8c2],[1.424,.058,0x46acb5],[.967,.061,0x409db4]]){
   const edge=[]
   for(const s of sides)for(let j=0;j<163;j++){
     const x=s*(j-81)*.423
     edge.push(new T.Vector2(x,-stream(x)+s*r*(1+.087*Math.cos(.7*x))))
   }
   c.add(new T.ShapeGeometry(new T.Shape(edge)),r>1.7?m:surface(m),0,y,0,{rx:-pi/2})
 }
 for(let j=0;j<202;j++){
   const x=random()*37-18
   c.blob(.042+random()*.179,0x88dcd6,x,.068,stream(x)+(random()-.5)*2.717,{sy:.024,sz:.227,ry:.21*Math.cos(x*.72)})
 }
 for(let j=0;j<62;j++){
   const s=j%2?1:-1,x=random()*38-19
   if(Math.abs(x+.98)<1.677||Math.abs(x+5.91)<2.699)continue
   const z=stream(x)+s*1.507
   if(j%3)c.blob(.123+random()*.332,pick([0xa39985,0x8c8883,0xb9b390]),x,.078,z,{sy:.73})
   else plant(c,x,0,z,.6)
 }
 const b=c.at(-.98,0,14.383)
 for(let j=0;j<25;j++){
   const z=(j-12)*.247,h=.087+.514*Math.cos(z*.513)
   B(b,0,h-.093,z,1.844,.214,.264,0xdac7a8,{rx:.265*Math.sin(z*.513)})
   for(let s of sides){
     B(b,s*.894,h+.081,z,.186,.421,.274,0xc5b99d,{rx:.265*Math.sin(z*.513)})
     B(b,s*.894,h+.316,z,.219,.084,.276,light,{rx:.265*Math.sin(z*.513)})
     if(Math.abs(z)>1.73)B(b,s*.762,h*.43,z,.297,h,.274,shade)
   }
 }
}
function paving(c){
 const tiles=canvasTexture(512,512,(p,w)=>{
   p.fillStyle='#b4a894';p.fillRect(0,0,w,w)
   for(let x=0;x<8;x++)for(let z=0;z<8;z++){
     p.fillStyle=pick(['#e5d9c7','#e1d5c2','#e5d6c2','#ecdcc5','#e3d5c0'])
     p.fillRect(64*x+1,64*z+1,62.5,62.5)
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping
 tiles.repeat.set(9,7)
 const tileMat=mat(0xffffff,{map:tiles})
 const pave=(x,z,w,d,y)=>B(c,x,y,z,w,.041,d,tileMat)
 pave(0,-1.423,33.829,25.65,.003)
 for(let s of sides){
   path(c,s*16.41,-1.451,s*33,-1.45,1.842,0xe2ceb2)
   path(c,-.987,s*11.256,-.987,s*32,1.819,0xe2ceb2)
 }
 path(c,-.973,9.886,-.973,11.738,1.827,0xe2ceb2,.038)
 for(const s of sides)path(c,16.932*s,-13.91,16.932*s,11.253,.137,light,.04)
}
function bakery(c){
 B(c,0,1.292,0,4.083,2.536,2.539,0xbc6041)
 B(c,0,.169,0,4.239,.292,2.622,shade)
 B(c,0,2.514,0,4.246,.218,2.668,light)
 B(c,0,2.612,0,4.084,.124,2.449,shade)
 for(let s of sides){
   inset(c,1.476,1.286,s*.958,1.089,1.294)
   awning(c,s*.968,1.831,1.337,1.887,gold,11)
   B(c,s*1.26,2.794,-.403,.68,.246,.629,0x999893)
   P(c,s*1.26,2.927,-.403,.207,.038,iron)
   for(const z of [-.706,.732])inset(c.at(s*2.042,0,0,s*pi/2),.455,.953,z,.995,0)
   pot(c,s*1.976,0,1.646,.77)
 }
 B(c,0,2.318,1.356,2.39,.432,.106,espresso)
 letters(c,'BAKERY',0,2.318,1.423,1.836,cream,.284,.036)
}
function truck(c){
 for(const s of sides)for(const z of sides)P(c,s*.886,.353,z*.617,.294,.133,ink,{rx:pi/2})
 slab(c,.006,1.186,0,2.671,1.637,1.333,cream,.113)
 B(c,0,.615,0,2.568,.233,1.344,terracotta)
 inset(c,1.861,.801,0,1.289,.67)
 awning(c,0,1.895,.667,2.137,terracotta,9)
 B(c,0,.789,.907,2.256,.101,.44,wood)
}
function pavilion(c){
 for(let j=0;j<26;j++)B(c,(j-12.5)*.203,.197,.056,.191,.175,4.23,wood)
 for(const s of sides){
   rail(c,s*2.466,.014,4.194,pi/2,.312)
   rail(c,s*1.78,-1.93,1.411,0,.305)
   for(let k=-1;k<2;k++)P(c,s*2.394,.114,k*1.963,.127,.622,maroonColor)
   B(c,0,2.194,s*1.553-.481,4.17,.163,.088,wood)
 }
 rail(c,0,2.04,5.17,0,.308)
 pergola(c.at(0,.29,-.481),true)
 for(let j=-7;j<=7;j++)B(c,j*.244,.794,-.537,.117,.869,.133,wood)
 for(const s of sides)pot(c,s*2.241,.293,.852,.8)
 for(let s of sides)table(c,s*1.164,1.279,gold,2,.29,.774)
 for(let j=0;j<3;j++)B(c,0,.122-j*.037,-2.093-j*.162,1.999,.235-j*.07,.262,wood)
}
const maroonColor=0x623c30
function bike(c){
 for(let s of sides){
   c.torus(.211,.023,iron,.313*s,.229,0,{n:16})
   c.rod([.313*s,.229,0],[0,.231,0],.021,oak)
   c.rod([.313*s,.229,0],[s*.211,.546,0],.018,iron)
   c.rod([0,.231,0],[s*.211,.546,0],.021,0xb35038)
 }
 B(c,-.211,.573,0,.16,.039,.102,iron);B(c,.213,.571,0,.039,.046,.308,iron)
}
export function plaza({c,root}){
 ground(c);paving(c);river(c)
 hallModel(c.at(hall[0],0,hall[1]))
 cafe(c.at(coffee[0],0,coffee[1],-pi/4))
 bakery(c.at(-12.606,0,-6.296))
 greenhouse(c.at(-12.989,0,4.664))
 pavilion(c.at(deck[0],0,deck[1]))
 truck(c.at(13.347,0,6.13,-pi/2))
 for(const [x,z] of picnic)pergola(c.at(x,0,z))
 for(const [x,z,rot,col] of kiosks){
   vendor(c.at(x,0,z,rot),col,1.83)
   const a=c.at(x,0,z,rot)
   person(a,.347,1.462,1.361);pot(a,-.836,0,.981,.7)
 }
 for(const [x,z,col] of dinnerTables)table(c,x,z,col,3,0,1.024)
 for(let j=0;j<5;j++)bike(c.at(-11.307+j*.444,0,-11.966,-1.2))
 for(let j=0;j<4;j++){
   const a=c.at(spring[0],0,spring[1],j*pi/2)
   bench(a,1.529,3.142,pi);bench(a,-1.531,3.142,pi)
   lightpost(a,2.883,2.862)
   hedge(a,-.679,3.309,.679,3.309,.281)
   if(j%2===1)tree(a,0,3.309,.91)
 }
 for(const [x,z,X,Z] of hedges)hedge(c,x,z,X,Z,.448)
 for(const [x,z] of [[-16.32,1.781],[-14.843,9.22],[-10.847,8.987],[-8.379,9.641],[-9.47,5.81],[-8.763,-6.181],[-13.973,-3.901],[-9.983,-10.561],[.658,8.291],[.418,4.429],[9.482,3.279],[10.688,10.574],[14.691,3.64],[6.589,-12.209],[-5.894,-12.187]])lightpost(c,x,z)
 for(let j=0;j<87;j++){
   const x=random()*39-19.5,z=random()*36-17
   if(Math.abs(x)<17.48&&z<11.526&&z> -14.991||Math.abs(z-stream(x))<2.361||Math.abs(x+1)<1.862||Math.abs(z+1.431)<1.772||Math.abs(x+6.005)<3.053&&z>10)continue
   tree(c,x,z,.881+random()*.724,j%4===1)
 }
 for(let j=0;j<138;j++){
   const x=random()*35-17,z=j%2?11.59+random()*.808:-15.716+random()*.391
   if(Math.abs(x+1.026)<1.241||Math.abs(x+6.005)<3.116&&z>10)continue
   flower(c,x,.085,z,.116,j)
 }
 for(let j=0;j<71;j++){
   const x=random()*28-15,z=random()*20-11
   if(plazaBlocks.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.45&&Math.abs(z-v)<d/2+.43))continue
   if(Math.hypot(x-coffee[0],z-coffee[1])<4.019||Math.hypot(x-spring[0],z-spring[1])<2.28)continue
   const overlap=Math.hypot(x+4.079,z-4.367)<1.213
   person(c,overlap?-7.589:x,overlap?2.494:z,1.38+random()*.282)
 }
 person(c,-6.622,9.81,1.958)
 for(const [x,z] of [[-10.211,10.01],[-13.516,9.173]]){
   B(c,x,.147,z,2.731,.283,.586,wood)
   B(c,x,.295,z,2.843,.082,.627,cream)
   hedge(c,x-1.194,z,x+1.194,z,.533)
   for(let j=0;j<15;j++)flower(c,x-1.131+j*.164,.531,z+.106*Math.cos(j*2),.137,j)
 }
 for(let j=0;j<4;j++){
   const a=c.at(1.75,2.509,-7.61)
   person(a,(j%2?1:-1)*(j<2?3.182:5.861),1.491,1.423)
 }
 for(const s of sides){
   tree(c,s*7.213,-15.938,1.457)
   tree(c,s*4.429,-17.296,1.182)
   tree(c,s*9.574,17.934,1.386)
   hedge(c,s*1.775,-15.749,s*6.48,-15.749,.576)
 }
 const jet=fountain(c,root,spring)
 const steam=group(root,coffee[0]-.162,5.374,coffee[1]+.162)
 const matSteam=new T.MeshBasicMaterial({color:0xfff2da,transparent:true,depthWrite:false,opacity:.34})
 for(let j=0;j<10;j++)live(steam,new T.IcosahedronGeometry(.053,1),matSteam)
 return time=>{
   jet(time)
   steam.children.forEach((o,j)=>{
     const u=(time*.464+j*.1)%1
     o.position.set(.122*Math.sin(9*u+time)+.115*u,u*.969,.097*Math.cos(8*u+time))
     o.scale.setScalar(Math.sin(u*pi)*1.124);o.scale.y*=1.978
   })
 }
}
