import * as T from 'three'
import {mat} from 'kit'
import {pi,tau,pick,random} from 'studio'
import {block as B,pole as P,sides,path,oak,iron,slab} from 'stone'
import {pearl,stone,steel,slate,navy,gold,coral,blue,sign,windowMat,solar,wood} from 'forum'
import {person,bench} from 'quad'
import {crowd,flood,flag,limestone,concrete,deck,sky,red} from 'stadium'
const diag=pi/4
export const tennis=[-13.39,-10.238,6.543,6.763,diag],hoops=[-7.874,-15.543,6.813,6.536,-diag]
export const wall=[-9.79,10.192,6.204,5.737,diag],dome=[4.937,-14.147,3.742],boxing=[-5.989,-7.235,3.017]
export const podium=[0,12.74,3.896,1.289,0],cup=[0,16.456,.881],spring=[7.548,11.758,1.302]
function terrace(c,w,rows,roof=false){
 for(let j=0;j<rows;j++){
   const h=.267+j*.175
   const d=j*.211
   B(c,0,h/2,-d,w,h,.232,j%2?concrete:stone)
   for(let n=0;n<Math.floor(w/.157);n++){
     const x=(n+.5)*.157-w/2
     if(Math.abs(x)<.146||Math.abs(x)>w/2-.128||random()<.12)continue
     crowd(c,x,h,-d,.843+random()*.115)
   }
 }
 for(let s of sides){
   const h=.398+rows*.175,d=rows*.211
   B(c,s*w/2,h*.461,-d*.52,.094,h*.929,d,stone)
   for(let k of [-1,0,1])P(c,s*(w/2-.041),h/2,-d*(.53+k*.451),.047,h,pearl)
 }
 if(roof){
   for(let k=-2;k<=2;k++){
     const x=k*w/5
     B(c,x,1.893,-.544,w/5-.006,.1,1.733,pearl,{rx:-.133})
     B(c,x,1.994,-.544,w/5-.021,.045,1.489,sky,{rx:-.133})
     for(let s of sides)c.rod([x+s*w/10,.043,-1.188],[x+s*w/10,1.936,.249],.034,steel)
   }
 }
}
function board(c,name,x,z,h,angle=0){
 const a=c.at(x,0,z,angle)
 for(let k of sides)P(a,.525*k,h*.5,0,.034,h,slate)
 sign(a,name,0,h,0,1.62,.636,navy,false)
}
const line=(c,x,z,X,Z,y=.119,w=.024)=>path(c,x,z,X,Z,w,pearl,y,.011)
export const hurdles=[-1.039,.3,1.639]
export function track(c){
 function oval(r,m,y){
   B(c,0,y,0,4.969,.019,r*2,m)
   for(let s of sides)c.cyl(r,r,.018,m,s*2.474,y,0,{n:56})
 }
 oval(3.078,limestone,.032)
 oval(2.977,red,.05)
 for(let j=0;j<5;j++){
   const r=1.587+j*.317
   for(let s of sides){
     line(c,-2.484,s*r,2.484,s*r,.076,.023)
     c.add(new T.TorusGeometry(r,.013,4,36,pi),pearl,s*2.474,.078,0,{rx:pi/2,rz:s>0?-pi/2:pi/2})
   }
 }
 oval(1.548,0x96be54,.063)
 for(let j=-3;j<=3;j++)B(c,j*.69,.081,0,.691,.012,2.853,j%2?0x93b651:0x82a749)
 for(let s of sides){
   line(c,-2.343,s*1.324,2.343,s*1.324)
   line(c,s*2.343,-1.324,s*2.343,1.324)
   line(c,s*2.337,1.56,s*2.337,2.936,.091,.046)
   for(let k of sides)P(c,s*2.343,.325,k*.509,.017,.491,pearl)
   B(c,s*2.343,.572,0,.035,.033,1.051,pearl)
   for(let k of sides)flood(c,s*3.728,k*2.938,2.929,-s*.57)
 }
 for(let x of hurdles){
   B(c,x-.359,.091,2.061,.587,.023,.291,0x4abf93)
   for(let s of sides){
     P(c,x,.189,2.061+s*.125,.013,.205,pearl)
     B(c,x-.044,.099,2.061+s*.125,.12,.026,.037,iron)
   }
   B(c,x,.311,2.061,.046,.058,.309,pearl)
   for(let j=-1;j<=1;j++)B(c,x,.311,2.061+j*.123,.048,.06,.048,coral)
 }
 terrace(c.at(0,.02,-3.124,0,.788),6.249,5,true)
 for(let j=0;j<5;j++)person(c.at(0,.09,0),3.018+random()*.739,j*.389-.792,1.012)
}
const water=mat(0x37badc,{roughness:.25,metalness:.08})
export function pool(c){
 B(c,0,.052,0,8.723,.12,6.141,limestone)
 B(c,0,.115,0,7.494,.036,3.691,0x378196)
 B(c,0,.138,0,7.318,.044,3.537,water)
 for(let j=-3;j<=3;j++){
   for(let i=-18;i<=18;i++)B(c,i*.196,.183,j*.561,.188,.044,.043,Math.abs(i)>13?red:i%2?pearl:blue)
   if(j<3){
     const z=j*.561+.28
     B(c,0,.162,z,6.677,.006,.049,0x1a94ab)
     for(let s of sides){
       B(c,s*3.337,.162,z,.041,.008,.263,0x1a94ab)
       B(c,s*3.872,.219,z,.241,.24,.236,stone)
       B(c,s*3.872,.368,z,.326,.082,.33,sky)
     }
   }
 }
 for(let j=0;j<134;j++)B(c,random()*7.18-3.59,.165,random()*3.254-1.627,.054+random()*.189,.005,.019,0x9ce9ef)
 terrace(c.at(0,.109,-2.173,0,.964),6.726,5,true)
 terrace(c.at(0,.109,2.23,pi,.779),7.818,4)
 board(c,'50 M',4.169,1.68,1.888,-pi/2)
 for(const k of sides)flood(c,k*3.614,-2.888,2.973,-k*.64)
 B(c,4.128,.951,-.797,.316,1.746,.45,concrete)
 for(let n=0;n<3;n++){
   const y=.669+n*.531
   B(c,3.89,y,-.797,.886,.118,.518,sky)
   for(let s of sides)B(c,4.064,y+.181,-.798+s*.241,.511,.051,.042,steel)
 }
}
export function court(c,basket){
 const base=basket?0xe2a564:0x5b9663
 B(c,0,.042,0,6.637,.103,6.408,concrete)
 B(c,0,.104,0,6.429,.053,3.861,basket?0x3a739a:0x599476)
 B(c,0,.138,0,5.138,.022,2.956,base)
 const mark=(x,z,X,Z)=>line(c,x,z,X,Z,.176)
 mark(0,-1.479,0,1.479)
 for(const k of sides){
   terrace(c.at(0,.073,k*1.919,k>0?pi:0,.941),6.287,6)
   mark(-2.569,k*1.478,2.569,k*1.478)
   mark(2.564*k,-1.48,2.564*k,1.48)
   if(basket){
     B(c,k*2.037,.155,0,1.05,.016,.899,0xc97a57)
     P(c,k*2.792,.597,0,.042,1.127,slate)
     B(c,k*2.546,1.167,0,.058,.506,.672,pearl)
     B(c,k*2.681,1.106,0,.237,.077,.091,slate)
     c.torus(.152,.022,red,k*2.366,1.036,0,{rx:pi/2})
     c.torus(.404,.014,pearl,k*1.512,.174,0,{rx:pi/2})
     for(let s of sides)mark(k*1.511,.436*s,k*2.568,.436*s)
   }else{
     mark(-2.569,k*1.097,2.569,k*1.097);mark(k*1.572,-1.09,k*1.572,1.097)
     P(c,0,.398,k*1.573,.031,.469,navy)
     for(let n=0;n<4;n++)B(c,0,.319+n*.095,0,.021,.019,3.132,n===3?pearl:slate)
   }
   person(c.at(0,.164,0),k*1.936,.526*k,1.128)
   flood(c,k*3.114,-2.887,2.569,-k*.24)
 }
 if(basket)c.torus(.494,.015,pearl,0,.18,0,{rx:pi/2})
 else mark(-1.574,0,1.574,0)
 board(c,basket?'24  –  22':'30  –  15',0,-3.065,1.921)
}
export function gym(c){
 c.cyl(3.919,3.989,.139,limestone,0,.086,0,{n:48})
 c.cyl(3.189,3.247,1.862,windowMat,0,1.038,0,{n:44})
 for(let i of [.239,.959,1.944,2.205])c.cyl(3.322,3.341,.129,pearl,0,i,0,{n:44})
 for(let j=0;j<32;j++){
   const a=c.at(0,0,0,j*pi/16)
   B(a,0,1.039,3.212,.049,1.889,.087,steel)
   if(j%8===4){
     B(a,0,1.106,3.116,1.924,2.034,.883,stone)
     for(let y of [.549,1.376])B(a,0,y,3.57,1.794,.559,.054,windowMat)
     B(a,0,2.152,3.116,2.058,.193,1.068,pearl)
   }
 }
 const roof=mat(0x6cacc1,{roughness:.22,metalness:.23})
 c.cyl(2.568,3.142,.357,pearl,0,2.407,0,{n:48})
 c.cyl(.537,2.596,.62,roof,0,2.866,0,{n:48})
 P(c,0,3.181,0,.58,.055,pearl)
 for(let j=0;j<24;j++){
   const a=j*pi/12
   c.rod([.562*Math.sin(a),3.202,.562*Math.cos(a)],[2.659*Math.sin(a),2.572,2.659*Math.cos(a)],.024,pearl)
 }
 for(let j=1;j<5;j++)c.torus(.535+j*.51,.027,pearl,0,3.182-j*.151,0,{rx:pi/2,n:48})
 for(let j=0;j<4;j++)B(c,0,.149+.053*j,3.822-j*.176,2.133,.127,.25,concrete)
}
export function ring(c){
 c.cyl(2.97,2.821,.574,limestone,0,.317,0,{n:8,ry:pi/8})
 c.cyl(1.191,1.227,.229,navy,0,.721,0,{n:8,ry:pi/8})
 c.cyl(1.151,1.167,.076,pearl,0,.859,0,{n:8,ry:pi/8})
 c.torus(.306,.014,coral,0,.901,0,{rx:pi/2})
 for(let n=0;n<8;n++){
   const a=c.at(0,0,0,n*pi/4)
   P(a,.443,1.184,1.046,.058,.673,n%2?red:navy)
   for(let j=0;j<3;j++)B(a,0,1.048+j*.172,1.055,.874,.031,.027,navy)
   if(n!==0&&n!==7){
     for(let j=0;j<5;j++){
       const r=1.722+j*.219,h=.724+j*.162
       B(a,0,h-.143,r,r*.841,.302,.24,j%2?concrete:stone)
       if(j%2)for(let k=-2;k<=2;k++)crowd(a,k*.26,h,r,1.08)
     }
   }
   B(a,0,.866,2.699,2.226,.583,.054,steel)
   for(let x of [-1,0,1])P(a,x,1.343,2.713,.017,1.076,slate)
   B(a,0,1.869,2.718,2.255,.045,.041,slate)
 }
 board(c,'ROUND  1',0,-2.641,1.944)
}
export function climbing(c){
 B(c,0,.091,0,6.25,.183,5.719,0xd6af7d)
 for(let s of sides){
   B(c,s*3.043,.351,0,.129,.468,5.733,wood)
   for(let j=-8;j<=8;j++)P(c,s*3.043,.484,j*.348,.036,.618,oak)
   for(let j of [-1,1])B(c,1.811*j,.364,s*2.824,2.549,.455,.094,wood)
 }
 for(let i=-2;i<=2;i++){
   const a=c.at(i*.98,.178,-2.316,0)
   B(a,0,1.064,0,.994,2.271,.457,i%2?pearl:limestone,{rx:i%2?.117:-.093})
   a.blob(.498,concrete,0,1.169,.157,{sz:.718,detail:0})
   for(let j=0;j<25;j++){
     const h=.081+random()*2.079
     a.blob(.047+random()*.042,pick([coral,navy,blue,gold,0x2b876a]),random()*.876-.438,h,.269+(i%2?.117:-.093)*(h-1.064),{detail:0})
   }
 }
 B(c,0,.219,-1.674,5,.088,1.16,0x4b869b)
 for(let i of [-1,0,1]){
   const x=i*1.444
   for(let j of sides)P(c,x+j*.48,.709,.692,.051,1.057,oak)
   B(c,x,1.23,.692,1.147,.081,.072,wood)
   B(c,x,.256,1.804,1.161,.124,.446,wood)
   person(c.at(0,.181,0),x,.294,1.231)
 }
 bench(c.at(0,.171,0),1.62,-.789,0)
}
const silver=mat(0xcbd9da,{metalness:.39,roughness:.268})
export function medals(c){
 for(let j of [-1,0,1]){
   const x=j*1.239,m=j===0?0xe6ab33:j>0?0xbc683b:0xa2adb2,h=j===0?1.272:j>0?.619:.881
   B(c,x,h/2,0,1.24,h,1.198,m)
   sign(c,String([2,1,3][j+1]),x,h*.5,.61,.474,.458,m,false)
   const winner=c.at(x,h,0)
   for(let k of sides){
     winner.rod([k*.063,.037,0],[k*.042,.304,0],.044,navy)
     winner.rod([k*.096,.476,0],[k*.265,.769,0],.034,0xb87653)
   }
   B(winner,0,.407,0,.221,.288,.154,j?pearl:coral)
   winner.blob(.113,0xd59a72,0,.689,0)
   winner.blob(.111,0x513222,0,.75,-.018,{sy:.687})
 }
 for(let k of sides){
   P(c,k*2.678,1.481,-.644,.039,2.91,slate)
   for(let j=0;j<9;j++){
     const x=k*.302*j
     const h=2.321+.077*x*x
     c.rod([x,h,-.644],[x+k*.302,2.321+.077*(x+k*.302)**2,-.644],.012,slate)
     c.cone(.127,.259,pick([coral,navy,blue,gold]),x+.133*k,h-.112,-.644,{n:3,rx:pi,sz:.081})
   }
   const arch=c.at(3.831*k,0,3.39,k*diag)
   for(let s of sides)B(arch,s*1.112,.815,0,.202,1.635,.323,limestone)
   B(arch,0,1.712,0,2.423,.279,.356,pearl)
   B(arch,0,1.546,0,2.11,.078,.277,navy)
 }
}
export function trophy(c){
 for(let j=0;j<4;j++)B(c,0,.1+.132*j,0,1.493-j*.241,.151,1.493-j*.241,stone,{ry:diag})
 c.lathe([[.402,.565],[.386,.665],[.177,.757],[.099,.972],[.282,1.194],[.478,1.842],[.449,1.857],[.211,1.277],[0,1.261]],silver,0,0,0,{n:34})
 for(let k of sides)c.torus(.269,.043,silver,k*.394,1.529,0,{sx:.782,sy:1.121})
}
