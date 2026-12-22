import * as T from 'three'
import {surface} from 'current'
import {mat,group,live} from 'kit'
import {pi,tau,random,pick,glow,star} from 'studio'
import {block as B,pole as P,slab,sides,iron,brass,roof} from 'stone'
import {tree,bench,hedge,lightpost,person} from 'quad'
import {conference,hackHall,auditorium,desk,solar,display,sign,blockhouse,pearl,stone,steel,navy,slate,blue,wood,windowMat,aqua,coral,gold} from 'forum'
import {landscape,wet,bridges,bank} from 'grounds'

const diag=pi/4
export const hack=[-12.068,-5.94],pitch=[0,-15.473],fountain=[0,6.538],hub=[0,0]
const labs=[[-5.94,-14.719,2.968,2.431,diag,1],[7.824,-13.732,6.48,2.423,-diag,2],[6.672,-8.259,4.634,2.532,diag,2]]
const tents=[[-2.481,5.365],[2.563,5.373],[3.907,6.124],[-3.161,12.044],[-16.46,-.061],[-15.052,1.453],[-13.489,2.918],[-2.074,-10.714],[2.076,-10.727],[-3.413,-12.296],[3.446,-12.32]]
const hedges=[[-7.38,3.252,-5.209,5.233],[7.38,3.252,5.209,5.233],[-8.899,8.095,-7.135,6.36],[9.062,8.156,7.381,6.573],[-14.161,-.393,-11.306,2.519],[-11.312,2.502,-9.19,.596],[-5.198,-6.268,-3.146,-8.281],[5.198,-6.268,3.146,-8.281],[-2.825,-9.569,-.992,-8.224],[2.825,-9.569,.992,-8.224]]
export const arenaBlocks=[
 [0,1.634,3.858,6.322],[0,11.942,3.522,1.133],[0,13.493,.808,.859],
 [0,-15.304,5.71,3.686],[11.26,-.12,2.817,3.987],[-4.037,6.199,1.079,.986],
 ...tents.map(([x,z])=>[x,z,1.191,1.182])
]
// Match rotated walls in their local coordinates, including walkways under skybridges.
const footprints=[
 ...bridges.flatMap(u=>sides.map(s=>{
   const r=Math.sign(u)*diag
   return [u+s*.937*Math.cos(r),bank(u)-s*.937*Math.sin(r),.12,5.086,r]
 })),
 [...hack,9.431,5.961,diag],[0,0,5.792,5.792,diag],
 ...sides.flatMap(s=>[[s*3.182,-.045,3.789,2.277,-s*diag],[s*4.679,2.009,4.55,2.799,-s*diag]]),
 ...labs,[-11.864,6.626,5.493,4.793,.164],
 ...hedges.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.243,-Math.atan2(v-z,u-x)])
].map(([x,z,w,d,r])=>[x,z,w*.5+.226,d*.5+.226,Math.cos(r),Math.sin(r)])
export function crossesWall(x,z,X,Z){
 const mx=(X+x)/2,mz=(Z+z)/2,dx=(X-x)/2,dz=(Z-z)/2
 for(const [u,v,w,d,cos,sin] of footprints){
   const a=(mx-u)*cos-(mz-v)*sin,b=(mx-u)*sin+(mz-v)*cos
   const h=dx*cos-dz*sin,k=dx*sin+dz*cos
   if(Math.abs(a)>=w+Math.abs(h)||Math.abs(b)>=d+Math.abs(k))continue
   if(Math.abs(a*k-b*h)<w*Math.abs(k)+d*Math.abs(h))return true
 }
 return false
}
export function freeArena(x,z,checkedWalls=false){
 if(Math.abs(x)>18.14||Math.abs(z)>19.965||Math.abs(x)+Math.abs(z)>24.764)return false
 if(Math.hypot(x-12.761,z+3.622)<4.314||Math.hypot(x-11.832,z-7.01)<3.619||Math.hypot(x,z-fountain[1])<1.443||wet(x,z))return false
 if(checkedWalls)return true
 for(const [u,v,w,d,cos,sin] of footprints){
   const a=x-u,b=z-v
   if(Math.abs(a*cos-b*sin)<w&&Math.abs(b*cos+a*sin)<d)return false
 }
 return true
}
function pitchStage(c,arts){
 B(c,0,.156,.075,5.323,.277,2.876,slate)
 for(let j=0;j<3;j++)c.cyl(1.87-j*.127,1.917-j*.13,.126,pearl,0,.122+j*.111,.093,{n:32,sz:.856})
 for(let j=-1;j<=1;j++){
   const a=c.at(j*2.037,0,j?-.69:-1.397,-j*diag)
   B(a,0,1.37,0,j?2.143:2.637,2.744,.173,stone)
   B(a,0,2.798,0,j?2.203:2.716,.173,.331,pearl)
   if(arts)arts.poster(a.at(0,1.311,.159),j+1,j?1.327:2.209)
   else display(a.at(0,1.373,.159),j?1.301:1.993,j?.711:1.121)
   if(j){
     B(a,j*1.02,1.433,.072,.113,2.866,.262,slate)
     a.rod([j*.999,.57,.197],[-j*.947,2.741,.197],.066,slate)
     person(c.at(0,.43,0),j*.747,.484,1.764)
     B(c,j*2.31,.444,.842,.322,.861,.389,navy)
   }
 }
 sign(c,arts?'FILM STAGE':'PITCH ARENA',0,2.578,-1.147,2.461,.476)
 for(let j=-6;j<=6;j++){
   if(!j)continue
   const a=c.at(0,0,.052,j*.114)
   B(a,0,.201,2.637,.273,.28,.293,navy)
   person(a.at(0,.14,0),0,2.558,1.097)
 }
}
function booth(c,n,arts){
 for(let s of sides)for(let t of sides)P(c,s*.581,.657,t*.549,.028,1.249,steel)
 roof(c,1.359,1.346,1.281,.343,arts?arts.colors[n%5]:pearl,1)
 B(c,0,.612,-.551,1.124,1.148,.065,stone)
 B(c,0,.295,.372,1.137,.538,.293,n%2?blue:navy)
 B(c,0,.587,.371,1.202,.057,.354,pearl)
 B(c,0,.919,-.506,.95,.347,.03,blue)
 for(let j=0;j<4;j++)B(c,(j-1.5)*.176,.694,.331,.094,.152,.109,[coral,gold,aqua,blue][j])
 person(c,0,.09,1.351)
}
function catwalk(c,x,z,X,Z){
 const len=Math.hypot(x-X,z-Z),a=c.at((x+X)/2,0,(z+Z)/2,-Math.atan2(Z-z,X-x))
 B(a,0,1.761,0,len,.761,.689,windowMat)
 for(let j of sides)B(a,0,1.778+j*.383,0,len+.161,.114,.879,pearl)
 const n=Math.ceil(len/.521)
 for(let j=0;j<=n;j++){
   const u=len*(j/n-.5)
   B(a,u,1.795,0,.042,.792,.738,steel)
   B(a,u,2.226,0,.043,.039,.714,steel)
 }
}
function maker(c,arts){
 B(c,0,.075,0,5.826,.111,5.094,steel)
 B(c,0,.942,-2.413,5.867,1.756,.192,stone)
 for(let j=0;j<3;j++){
     B(c,-2.74,.541+j*.348,-1.573,.41,.078,1.443,wood)
     for(let n=0;n<5;n++)B(c,-2.73,.684+.349*j,-2.039+.246*n,.326,.203,.173,pick([navy,blue,wood,steel]))
 }
 for(let s of sides){
   B(c,2.805,.945,s*1.087,.15,1.736,2.521,pearl)
   B(c,2.711,1.028,s*1.099,.072,.725,1.862,windowMat)
   if(arts){arts.workshop(c,s);continue}
   desk(c.at(s*1.4,.128,1.266,0,.872))
   desk(c.at(s*1.417,.128,-.984,pi,.782))
 }
 B(c,0,.946,-1.032,.137,1.806,2.81,pearl)
 blockhouse(c.at(-1.437,0,-1.393),2.903,2.126,2,false)
 sign(c,arts?'POTTERY':'MAKER LAB',2.269,1.625,2.414,1.903,.431)
 sign(c,arts?'CLAY STUDIO':'INNOVATION HUB',-1.42,1.913,-.25,2.292,.374)
 B(c,1.703,1.682,2.284,2.435,.183,.232,pearl)
 B(c,1.254,.834,2.264,.149,1.684,.204,stone)
}
function awards(c){
 const z=11.919
 B(c,0,.112,z,3.451,.207,1.114,steel)
 for(let s of sides){
   const x=s*1.518
   for(let k of sides)P(c,x+k*.084,1.034,z,.022,2.022,slate)
   for(let k=0;k<10;k++)c.rod([x+.084*(-1)**k,k*.204,z],[x-.084*(-1)**k,(k+1)*.204,z],.018,slate)
   B(c,s*2.032,1.168,z,.371,1.218,.048,blue)
   star(c,s*2.032,1.186,z+.046,.144,gold,5)
   P(c,s*2.232,.87,z,.022,1.743,steel)
   B(c,s*1.444,.291,z+.489,.274,.566,.256,navy)
 }
 sign(c,'AWARDS STAGE',0,1.936,z,3.164,.478)
 for(let j=-1;j<=1;j++){
   const h=[.464,.708,.344][j+1]
   B(c,j*.639,.207+h/2,z,.628,h,.634,[steel,gold,wood][j+1])
   sign(c,['2','1','3'][j+1],j*.639,.212+h/2,z+.308,.239,.25,navy,false)
 }
 const a=c.at(0,0,13.493)
 for(let i=0;i<3;i++)B(a,0,.069+.127*i,0,.86-.126*i,.127,.86-.126*i,stone)
 a.lathe([[.19,.373],[.19,.421],[.062,.473],[.048,.733],[.177,.831],[.261,1.124],[.209,1.124],[.147,.961],[.014,.94]],gold,0,0,0)
 for(let k of sides)a.torus(.126,.026,gold,k*.219,.927,0)
 for(let j=-8;j<=8;j++)if(Math.abs(j)>1)person(c,j*.292,13.235+random()*.688,1.062+random()*.378)
}
function spray(c,root){
 const [x,z]=fountain
 for(const [r,y,m] of [[1.421,.055,0x8eb951],[1.224,.121,steel],[1.153,.171,pearl],[.986,.203,surface(0x45b1c6)]])c.cyl(r,r,.087,m,x,y,z,{n:40})
 const water=group(root,x,.236,z)
 const mist=mat(0xacf4ff,{transparent:true,opacity:.7,depthWrite:false})
 for(let j=0;j<11;j++){
   const a=j*tau/11
   const arc=new T.CatmullRomCurve3(Array.from({length:9},(_,n)=>new T.Vector3(.521*Math.sin(a)*n/8,(j%3===0?1.127:.659)*Math.sin(n*pi/8),.521*Math.cos(a)*n/8)))
   live(water,new T.TubeGeometry(arc,14,.014,4,false),mist)
 }
 return t=>{water.scale.y=.934+.061*Math.sin(t*3.651);water.rotation.y=t*.133}
}
export function arena(c,root,arts){
 landscape(c)
 for(const [x,z,X,Z] of hedges)hedge(c,x,z,X,Z,.362)
 conference(c,arts);hackHall(c.at(hack[0],0,hack[1],diag),arts)
 auditorium(c.at(12.761,0,-3.622,-.592),false,arts)
 auditorium(c.at(11.832,0,7.01,.303,.817),true,arts)
 maker(c.at(-11.864,0,6.626,.164,.942),arts)
 pitchStage(c.at(0,0,pitch[1]),arts)
 for(const [x,z,w,d,r,n] of labs)blockhouse(c.at(x,0,z,r),w,d,n)
 for(const [j,[x,z]] of tents.entries())booth(c.at(x,0,z,x>0?-diag:diag,.892),j,arts)
 booth(c.at(-4.037,0,6.199,diag,.832),8,arts)
 catwalk(c,-2.347,-1.025,-6.485,-5.19);catwalk(c,-6.485,-5.19,-8.098,-4.825)
 catwalk(c,1.361,-2.173,6.595,-7.55)
 for(let i=0;i<4;i++){
   const a=c.at(-10.943,0,.611,i*pi/2)
   a.blob(.259,[gold,blue,coral,aqua][i],.591,.19,0,{sy:.757})
   person(a,.538,.42,1.125)
 }
 for(let s of sides)for(let j=0;j<3;j++){
   const x=s*(6.495+j*.556)
   P(c,x,1.036,-2.745+j*.505,.019,2.067,slate)
   B(c,x+s*.176,1.819,-2.747+j*.505,.368,.441,.018,[blue,coral,pearl][j],{ry:s*.316})
 }
 for(let j=0;j<163;j++){
   const x=random()*32-16,z=random()*24.125-13.19
   if(!freeArena(x,z)||arenaBlocks.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.426&&Math.abs(z-v)<d/2+.426)||Math.abs(x)<1.684||Math.hypot(x+9.2,z+3.06)<1.66)continue
   person(c,x,z,1.041+random()*.396)
 }
 if(arts)arts.exhibition(c,root)
 else awards(c)
 for(let k of sides){
   for(let j=0;j<3;j++){
     const a=c.at(k*(3.435+j*.463),0,12.963-j*.275,-.612*k)
     person(a,0,0,1.32)
     if(j===0){
       for(let n=0;n<3;n++)a.rod([0,.697,.228],[.244*Math.cos(n*tau/3),0,.228+.223*Math.sin(n*tau/3)],.019,iron)
       B(a,0,.798,.238,.234,.169,.179,navy)
       P(a,0,.802,.128,.065,.155,iron,{rx:pi/2})
     }
   }
   for(let j=0;j<3;j++)person(c,k*(1.333+j*.518),8.175-.063*j,1.213)
 }
 return spray(c,root)
}
