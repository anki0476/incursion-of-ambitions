import {surface} from 'current'
import * as T from 'three'
import {mat,canvasTexture} from 'kit'
import {pi,random,pick,plant,flower} from 'studio'
import {block as B,pole as P,sides,path,iron} from 'stone'
import {ground,tree,bench,lightpost} from 'quad'
import {pearl,steel,navy,slate,stone} from 'forum'

export const bank=x=>16.65-5.89*(1-Math.exp(-x*x/46))+.237*Math.cos(.904*x)
export const bridges=[-7.65,0,7.65]
const taper=x=>Math.sqrt(Math.max(0,1-(x/13.497)**16))
export const width=x=>(1.246+.104*Math.sin(x*1.516))*taper(x)
export function bridgeY(x,z){
 for(let u of bridges){
   const k=u===0?0:-Math.sign(u),dx=x-u,dz=z-bank(u)
   const across=(dx+k*dz)/(k?Math.SQRT2:1),along=(dz-k*dx)/(k?Math.SQRT2:1)
   if(Math.abs(across)<.758&&Math.abs(along)<2.53)return .082+.384*Math.cos(along*pi/5.09)
 }
 return 0
}
export function wet(x,z){return width(x)>0&&Math.abs(z-bank(x))<width(x)+.175&&!bridgeY(x,z)}
function canal(c){
 for(const [r,y,m] of [[.342,.014,0xd9ba8d],[.08,.044,0x6dc9cc],[-.138,.049,0x45acbf],[-.446,.057,0x3498b4]]){
   const p=[]
   for(const s of sides)for(let j=0;j<=144;j++){
     const x=(j-72)*.18745*s
     p.push(new T.Vector2(x,-bank(x)+s*(width(x)+r*taper(x))))
   }
   c.add(new T.ShapeGeometry(new T.Shape(p)),r>.3?m:surface(m),0,y,0,{rx:-pi/2})
 }
 for(let j=0;j<205;j++){
   const x=random()*26.2-13.1
   c.blob(.05+random()*.156,0x8cd6d2,x,.065,bank(x)+(random()-.5)*2.176*taper(x),{sy:.019,sz:.161,ry:Math.sign(x)*.581,detail:0})
 }
 for(let n=0;n<87;n++){
   const x=random()*26.68-13.34,z=bank(x)+(n%2?-1:1)*(width(x)+random()*.167)
   if(bridges.some(u=>Math.abs(x-u)<1.983))continue
   if(n%5)c.blob(.094+random()*.29,pick([0xbeb9a8,0x9ca29c,0x828177]),x,.081,z,{sy:.756,detail:0})
   else plant(c,x,.026,z,.529)
 }
 for(const u of bridges){
   const a=c.at(u,0,bank(u),u===0?0:Math.sign(u)*pi/4)
   const top=z=>.068+.384*Math.cos(z*pi/5.09)
   for(let j=-12;j<=12;j++){
     const z=j*.207,y=top(z),rot={rx:.237*Math.sin(z*pi/5.09)}
     B(a,0,y-.104,z,1.983,.21,.218,stone,rot)
     for(let k of sides){
       B(a,k*.937,y+.056,z,.116,.139,.217,pearl,rot)
       B(a,k*.937,y+.498,z,.049,.048,.22,slate,rot)
       if(j%2===0)P(a,k*.937,y+.298,z,.019,.437,slate)
     }
   }
 }
}
function van(c){
 c.box(.61,.512,1.289,pearl,0,.369,0,{r:.125})
 B(c,0,.441,0,.621,.214,1.219,navy)
 for(let k of sides)for(let s of sides){
   B(c,s*.316,.443,k*.271,.022,.23,.043,steel)
   P(c,s*.298,.168,k*.407,.112,.094,iron,{rz:pi/2})
   B(c,s*.157,.247,k*.632,.136,.077,.028,k>0?pearl:0xd9613c)
 }
}
export function streets(c){
 for(let j=0;j<4;j++){
   const a=c.at(0,0,0,pi/4+j*pi/2)
   B(a,0,.001,18.91,146,.048,2.498,0x737882)
   for(let k=-47;k<=47;k++)if(Math.abs(Math.abs(k*1.524)-9.383)>.763)B(a,k*1.524,.031,18.91,.786,.012,.04,pearl)
   for(let k of sides){
     B(a,0,.019,18.91+k*1.336,146,.064,.189,0xd8ccba)
     B(a,0,.03,18.91+k*1.121,146,.015,.043,pearl)
     for(let i=-3;i<=3;i++)B(a,k*9.383+i*.17,.036,18.91,.098,.012,2.337,pearl)
     path(a,k*9.383,20.224,k*9.383,76,2.377,0x737882)
     for(let n=0;n<36;n++)B(a,k*9.383,.042,21.017+n*1.526,.042,.016,.814,pearl)
     for(let n=0;n<5;n++){
       const u=k*(.498+3.476*n)
       if(j>1||Math.abs(u)>3.5)lightpost(a,u,17.462)
     }
     van(a.at(k*(3.848+random()*3.311),.023,18.91+k*.604,k*pi/2))
   }
   if(j<2)continue
   B(a,0,0,21.452,7.228,.051,2.582,0x737882)
   for(let n=-4;n<=4;n++){
     B(a,n*.847,.032,21.43,.036,.017,2.212,pearl)
     if(n%3===0)van(a.at(n*.847+.389,.024,21.695))
   }
 }
}
const lanes=[
 [-17,-2.766,0,-15.764,1.571],[17,-2.766,0,-15.764,1.571],
 [-12.328,-.596,0,9.451,1.957],[12.328,-.596,0,9.451,1.957],
 [-13.28,-.13,0,13.066,1.623],[13.28,-.13,0,13.066,1.623],
 [-6.23,-5.322,0,-.911,1.452],[6.23,-5.322,0,-.911,1.452],
 [-6.21,-5.649,0,-11.46,1.718],[6.21,-5.649,0,-11.46,1.718],
 [-12.12,-5.106,-6.129,.921,1.772],[11.48,-3.64,6.129,1.367,1.772],
 [-6.2,-5.653,-8.59,2.339,1.637],[6.2,-5.653,8.59,2.339,1.637],
 [-8.581,2.357,-14.718,9.197,1.607],[8.581,2.357,14.718,9.197,1.607],
 [-8.581,2.357,-5.327,6.384,1.729],[8.581,2.357,5.327,6.384,1.729],
 [0,-16.387,0,-3.132,2.012],[-5,-11.151,5,-11.151,1.889],
 [-4.919,-10.961,-12.219,-18.267,1.631],[4.919,-10.961,12.219,-18.267,1.631],
 [-11.263,5.157,-5.275,10.971,1.864],[11.263,5.157,5.275,10.971,1.864],
 [0,6.411,0,15.261,2.096],[0,15.89,0,23.784,1.867],
 [-5.916,10.51,-12.921,17.515,1.733],[5.916,10.51,12.921,17.515,1.733]
]
function tiles(c){
 const map=canvasTexture(256,256,p=>{
   p.fillStyle='#b8b29f';p.fillRect(0,0,256,256)
   for(let x=0;x<4;x++)for(let z=0;z<4;z++){
     p.fillStyle=pick(['#ddd8c8','#e2dbcc','#e7dcc7','#e3d7c3'])
     p.fillRect(x*64+1,z*64+1,62.5,62.5)
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const tile=mat(0xffffff,{map})
 // Identical UV scale on intersecting paths keeps tile size consistent.
 let level=0
 function pave(g,x,z,ry=0){
   const u=g.attributes.uv,p=g.attributes.position
   for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/1.532,p.getY(k)/1.532)
   c.at(x,0,z,ry).add(g,tile,0,.031+level++*.00029,0,{rx:-pi/2})
 }
 for(const [x,z,X,Z,w] of lanes)pave(new T.PlaneGeometry(Math.hypot(X-x,Z-z),w),(x+X)/2,(z+Z)/2,-Math.atan2(Z-z,X-x))
 for(let [x,z,w,d] of [[0,6.016,5.946,6.039],[0,-13.784,6.258,6.475],[0,-9.559,9.2,2.606],[0,11.936,6.546,2.534]])pave(new T.PlaneGeometry(w,d),x,z)
 for(const [x,z,r] of [[0,6.644,3.447],[0,12.364,3.721],[0,-14.127,3.625],[-11.634,6.41,3.335],[11.855,7.258,3.551]])pave(new T.CircleGeometry(r,42),x,z)
}
export function landscape(c){
 ground(c,false);streets(c);tiles(c);canal(c)
 // Let very tall phone cameras see the wooded land beyond the perimeter road.
 B(c,0,-.185,0,169,.21,169,0x91bb56)
 for(let j=0;j<165;j++){
   const x=40*random()-20,z=-(28+random()*35)
   if(Math.abs(Math.abs(x+z)-26.744)<2.78||Math.abs(Math.abs(z-x)-26.744)<2.78||Math.abs(Math.abs(z+x)-13.269)<2.783||Math.abs(Math.abs(z-x)-13.269)<2.783)continue
   tree(c,x,z,.7+random()*.84,true)
 }
 for(let j=0;j<509;j++){
   const x=54*random()-27,z=52*random()-26
   if(Math.abs(x)+Math.abs(z)<24.244||Math.abs(Math.abs(x)+Math.abs(z)-26.692)<2.863||Math.abs(Math.abs(x)-Math.abs(z)-13.271)<2.21||Math.abs(Math.abs(z)-Math.abs(x)-13.271)<2.21||Math.abs(z-bank(x))<1.897||Math.abs(x)<1.722||Math.abs(Math.abs(x)-Math.abs(z))<5.686&&z<0&&Math.abs(z)<17.121)continue
   if(Math.abs(Math.abs(x+z)-26.744)<2.987||Math.abs(Math.abs(z-x)-26.744)<2.987||Math.abs(Math.abs(z+x)-13.269)<2.783||Math.abs(Math.abs(z-x)-13.269)<2.783)continue
   tree(c,x,z,.712+random()*.612,j%3!==1)
 }
 for(const s of sides){
   for(let j=0;j<4;j++){
     tree(c,s*(7.844+1.211*j),j<2?7.306:13.126,.592+random()*.18)
     tree(c,s*(15.986+.701*j),4.859-j*.342,.672+random()*.312)
   }
   for(let [x,z] of [[7.569,3.527],[7.788,.116],[3.73,10.339],[8.272,6.616],[4.269,-15.93],[6.727,-16.691],[10.374,-13.444]])tree(c,x*s,z,.887)
   for(const [x,z] of [[2.711,17.307],[4.686,16.974],[7.182,15.54]]){
     tree(c,s*x,z,.678)
     for(let j=0;j<5;j++)flower(c,s*(x-.411+j*.174),.053,z+.254,.105,j)
   }
   bench(c,s*8.684,9.989,-s*pi/4);bench(c,s*2.712,13.967,-s*.458)
   for(const [x,z] of [[2.993,7.95],[5.698,5.913],[3.126,10.563],[8.415,4.016],[6.901,-1.538],[4.437,-6.343],[4.166,-10.275],[5.62,-14.33],[11.8,2.201],[8.191,10.101]])lightpost(c,x*s,z)
 }
}
