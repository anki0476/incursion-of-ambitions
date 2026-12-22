import * as T from 'three'
import {mat} from 'kit'
import {pick,random,glow,letters,tube,pi,tau,flower,plant,star} from 'studio'
import {creeper,bush} from 'garden'

export const tones=[0x54e3ff,0xc77aff,0xff4935,0x3bffb2,0xffb52e,0x99baff,0xff9339]
const trim=0xffdcad,white=0xfff1cd,clay=0xcc714e,oak=0x92484a,slate=0x30314c,iron=0x232441,metal=0x496085
const facades=[0xe5ba95,0x889cca,0xe25746,0xfea261,0xf3cfac,0xae6656]
const roofs=[0x22728b,0x555890,0xaf2e50,0x20877f,0x32405d,0x345396]
const pane=glow(0xff963c,1.32),lit=glow(0xffdc80,2),sky=glow(0x4bbdfd,1.09)
export const neons=tones.map(t=>glow(t,1.67))
const names=['LIBRARY','LAB','ARENA','CAFE','STUDIO','DORM']
const A=[-1,1]
const cube=new T.BoxGeometry(1,1,1)
export function block(c,x,y,z,w,h,d,m,o={}){
 c.add(cube,m,x,y,z,{sx:w,sy:h,sz:d,...o})
}
function slab(c,w,h,d,m,x,y,z,r=.026){c.box(w,h,d,m,x,y,z,{r})}
function gable(c,x,y,z,span,rise,d,m){
 const p=new T.Shape()
 p.moveTo(-span,0);p.lineTo(span,0);p.lineTo(0,rise);p.closePath()
 c.add(new T.ExtrudeGeometry(p,{depth:d,bevelThickness:.022,bevelSize:.024,bevelSegments:1}),m,x,y,z-d/2)
}
function frame(c,x,y,z,w,h,color,hot,detail=1){
 const b=c.at(x,y,z)
 block(b,0,0,.036,w+.14,h+.13,.08,color)
 block(b,0,0,.084,w+.06,h+.045,.048,iron)
 block(b,0,0,.116,w,h,.038,hot)
 for(let j=-1;j<=1;j+=2){
   block(b,j*(w/2+.04),0,.126,.069,h+.1,.115,color)
   block(b,j*w*.24,0,.15,.033,h,.036,slate)
 }
 block(b,0,.12*h,.15,w,.04,.055,slate)
 block(b,0,0,.15,.044,h,.054,slate)
 slab(b,w+.23,.096,.24,color,0,-h/2-.07,.114,.018)
 block(b,0,h/2+.058,.105,w+.18,.089,.19,color)
 if(detail===1){
   const ink=[0x4a3152,0x88344f,0x995452,0x4c557c]
   for(let j=0;j<10;j++){
     const a=w*(random()-.5)*.8,H=.08+random()*.18
     block(b,a,(-h+H)*.5,.14,.065,H,.039,pick(ink))
   }
 }
 if(detail===2)for(let s of A){
   block(b,s*w*.404,0,.147,w*.168,h,.035,0xd67560)
   block(b,s*w*.36,-.17,.178,w*.19,.066,.026,trim)
 }
}
function door(b,i){
 const m=i===0?oak:iron
 block(b,0,.79,.03,1.11,1.49,.13,slate)
 for(let a of A){
   block(b,.23*a,.82,.108,.44,1.29,.085,m)
   block(b,.236*a,.933,.16,.347,.86,.038,i===1?sky:pane)
   block(b,.236*a,.84,.185,.36,.03,.026,m)
   block(b,.236*a,1.198,.185,.36,.03,.026,m)
   block(b,.49*a,.846,.15,.084,1.39,.14,trim)
   b.cyl(.028,.028,.17,0xffc157,.063*a,.7,.213)
 }
 slab(b,1.22,.112,.33,trim,0,1.53,.131)
 for(let j=0;j<3;j++){
   slab(b,1.53-.12*j,.077,.77-.18*j,0xbd9d94,0,.04+j*.071,.38-.09*j,.016)
   block(b,0,.07+j*.071,.765-.18*j,1.48-.11*j,.023,.018,neons[i])
 }
}
function shell(c,i){
 const wall=facades[i]
 slab(c,5.02,.342,3.08,slate,0,.097,0,.046)
 slab(c,4.81,1.84,2.82,wall,0,1.123,0,.046)
 slab(c,4.93,.12,2.95,trim,0,.332,0)
 slab(c,4.94,.125,2.94,roofs[i],0,1.938,0)
 slab(c,5,.12,3.06,white,0,2.032,0)
 for(let a of A)for(let j of A)block(c,a*2.345,1.132,j*1.352,.213,1.62,.215,i===1?metal:trim)
 const glass=i===1?sky:i===2?neons[2]:pane
 for(let k=0;k<4;k++){
   const b=c.at(0,0,0,k*pi/2).at(0,0,k%2?2.404:1.408)
   const front=k===0
   for(const a of A){
     if(i===0&&front){
       for(let t of [-.302,.302])frame(b,a*1.46+t,1.095,0,.38,.98,trim,lit,0)
     }else frame(b,a*(k%2?.62:1.46),1.046,0,k%2?.8:1.16,i===1?1.17:.92,i===1||i===2?iron:trim,glass,i===5?2:i===2?0:1)
     if(!front){
       for(let j=0;j<4;j++)block(b,a*(k%2?1.17:2.15),.5+j*.37,.025,.22,.1,.065,clay)
     }
   }
   if(k===2)frame(b,0,1.15,0,.78,.62,slate,glass,0)
 }
 door(c.at(0,0,1.398),i)
 const plate=c.at(0,i===0?1.78:1.82,i===0?2.11:i===3?2.15:1.823)
 const width=i===1?1.2:i===0?2.16:1.77
 slab(plate,width+.102,.437,.182,roofs[i],0,0,-.055,.062)
 slab(plate,width,.365,.192,iron,0,0,-.042,.033)
 letters(plate,names[i],0,-.012,.061,width-.218,neons[i],.227,.036)
 for(const a of A){
   block(plate,a*(width*.45),.05,-.315,.078,.084,.62,iron)
   const t=c.at(a*.838,1.352,1.66)
   t.rod([0,.09,-.25],[0,.09,.03],.024,iron)
   t.cyl(.078,.105,.18,lit,0,0,0,{n:8})
   t.cone(.128,.087,iron,0,.13,0)
 }
}
function pitch(c,i,rise,width=2.53){
 const m=roofs[i]
 gable(c,0,2.094,0,width-.13,rise,2.85,facades[i])
 const length=Math.hypot(width,rise),angle=Math.atan2(rise,width)
 for(const a of A){
   const x=a*width*.5,y=2.112+rise*.5,rz=-a*angle
   c.box(length+.1,.148,3.36,m,x,y,0,{rz,r:.032})
   for(let j=-6;j<=6;j++)block(c,x,y+.086,j*.262,length+.094,.055,.037,i===0?0x4898a2:metal,{rz})
   for(let j of A)block(c,x,y,j*1.69,length+.08,.144,.07,white,{rz})
 }
 c.cyl(.099,.099,3.49,clay,0,2.166+rise,0,{rx:pi/2})
}
function clock(c,x,y,z,r){
 c.cyl(r,r,.12,oak,x,y,z,{rx:pi/2,n:32})
 c.cyl(r*.87,r*.87,.128,lit,x,y,z+.02,{rx:pi/2,n:32})
 for(let j=0;j<12;j++){
   const a=j*pi/6
   block(c,x+Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,z+.096,.025,.066,.024,iron,{rz:-a})
 }
 for(const [a,s] of [[1,.66],[-1.1,.51]])c.rod([x,y,z+.12],[x+Math.sin(a)*s*r,y+Math.cos(a)*s*r,z+.12],.022,iron)
}
function library(c,b){
 pitch(b,0,1.042)
 for(const a of A){
   for(let j of [.98,2.13]){
     const x=a*j
     c.cyl(.099,.136,1.61,white,x,1.045,1.796,{n:12})
     for(let k of [.228,.34,1.733,1.84])slab(c,.328,.105,.346,trim,x,k,1.796,.018)
   }
 }
 block(c,0,2.032,1.684,4.78,.19,.761,white)
 block(c,0,2.13,1.84,4.94,.055,.27,neons[0])
 gable(b,0,2.173,1.71,2.476,1.047,.57,trim)
 gable(b,0,2.246,2.005,2.146,.896,.038,0x317f90)

 clock(b,0,2.608,2.084,.416)
 for(let a of A)block(b,a*1.241,2.738,2.05,2.79,.127,.134,white,{rz:-a*.4})
 // Bell turret and its verdigris lantern.
 slab(b,.99,.75,.99,trim,0,3.306,-.58)
 for(let j=0;j<4;j++){
   const p=b.at(0,3.382,-.58,j*pi/2)
   for(let s of [-.2,0,.2])block(p,s,0,.501,.117,.37,.039,slate)
 }
 slab(b,1.24,.142,1.24,white,0,3.74,-.58)
 b.cone(.867,.72,roofs[0],0,4.148,-.58,{n:4,ry:pi/4})
 b.blob(.09,lit,0,4.54,-.58)
}
function lab(c,b){
 for(let a of A){
   for(let x of [2.24, .721]){
     slab(c,.155,1.73,.24,metal,x*a,1.163,1.477)
     block(c,x*a,1.126,1.606,.043,1.41,.022,neons[1])
   }
   for(let h of [.44,1.74])block(c,1.49*a,h,1.59,1.4,.046,.104,neons[1])
   const t=b.at(1.763*a,2.18,-.48)
   slab(t,1,.514,1.17,metal,0,.219,0,.06)
   for(let j=0;j<5;j++)block(t,-.31+j*.155,.22,.594,.078,.305,.06,iron)
   t.cyl(.366,.366,.1,slate,0,.489,0)
   t.torus(.27,.038,neons[1],0,.545,0,{rx:pi/2})
   t.cyl(.025,.045,1.48,slate,a*.24,1.029,-.386)
   t.blob(.066,neons[2],a*.24,1.797,-.386)
   for(let j of [1.3,1.52])block(t,a*.24,j,-.39,.43,.029,.041,metal)
 }
 slab(b,5.21,.174,3.239,roofs[1],0,2.176,0,.064)
 slab(b,5.16,.058,3.117,neons[1],0,2.269,0)
 slab(b,4.9,.087,3,slate,0,2.312,0)
 for(const [r,y,m] of [[1.07,2.4,metal],[.947,2.544,iron],[.911,2.668,neons[1]],[.808,2.77,slate]])b.cyl(r,r,.139,m,0,y,0,{n:32})
 for(let j=0;j<3;j++){
   const a=j*pi/3
   b.torus(.883,.034,j===0?white:neons[1],0,3.451,0,{rx:.71,ry:a,n:40})
 }
 b.blob(.396,neons[1],0,3.451,0,{detail:2})
 star(b,0,3.452,.41,.201,lit)
}
function arena(c,b){
 slab(b,5.28,.17,3.3,slate,0,2.15,0)
 for(let j=0;j<4;j++){
   const p=b.at(0,2.215,0,pi*j/2)
   for(let k=0;k<3;k++){
     const w=(j%2?2.21:4.19)+k*.24,z=(j%2?1.91:.91)+k*.207
     block(p,0,k*.147,z,w,.218,.248,k%2?0x8a2448:0xd34243)
     block(p,0,.118+k*.147,z,w,.033,.235,0xfa986a)
   }
   block(p,0,.095,j%2?2.54:1.566,j%2?3:5.13,.08,.101,neons[2])
 }
 for(let a of A){
   const p=b.at(a*1.949,2.24,-.892)
   for(const side of A)p.rod([side*.27,0,0],[side*.15,1.571,.13],.053,metal)
   for(let j=0;j<3;j++)p.rod([.2*(j%2?1:-1),.37+j*.38,.077],[.2*(j%2?-1:1),.74+j*.38,.096],.028,trim)
   p.box(1.086,.67,.149,slate,0,1.71,.12,{rx:-.18})
   for(let x=-.375;x<=.375;x+=.25)for(let y of [-.13,.13])p.cyl(.103,.126,.122,lit,x,1.71+y,.241-y*.16,{rx:pi/2-.18,n:8})
 }
 const cup=b.at(0,2.519,.934)
 const gold=mat(0xffb322,{metalness:.22,roughness:.31,emissive:0xff6a09,emissiveIntensity:.42})
 cup.lathe([[.37,0],[.37,.113],[.095,.235],[.08,.432],[.267,.49],[.45,.731],[.51,1.099],[.423,1.1],[.34,.82],[.01,.631]],gold)
 for(let a of A)tube(cup,[[a*.47,.97,0],[a*.703,.98,0],[a*.651,.759,0],[a*.281,.547,0]],.054,gold)
 star(cup,0,.842,.464,.188,lit,5)
}
function mug(c,scale){
 const b=c.at(0,0,0,0,scale)
 b.cyl(.64,.53,.096,trim,0,.05,0)
 b.lathe([[0,.058],[.28,.084],[.39,.23],[.448,.67],[.388,.67],[.35,.16]],white)
 b.torus(.186,.058,white,.459,.359,0)
 b.cyl(.386,.376,.05,0x5f2b2a,0,.589,0)
 b.torus(.205,.034,trim,0,.621,0,{rx:pi/2})
}
function cafe(c,b){
 slab(b,5.18,.168,3.18,roofs[3],0,2.163,0)
 slab(b,4.97,.097,2.93,0xa8563f,0,2.269,0)
 for(let j=0;j<14;j++){
   const m=j%2?0xff6649:0xffe7b0,x=(j-6.5)*.349
   const s=new T.Shape()
   s.moveTo(1.36,2.05);s.quadraticCurveTo(1.65,1.793,2.05,1.67)
   s.lineTo(2.05,1.742);s.quadraticCurveTo(1.672,1.85,1.36,2.144);s.closePath()
   c.add(new T.ExtrudeGeometry(s,{depth:.348,bevelEnabled:false}),m,x+.174,0,0,{ry:-pi/2})
   c.cyl(.175,.175,.055,m,x,1.682,2.031,{rx:pi/2,n:12})
 }
 for(let s of A){
   c.rod([s*1.756,-.041,2.026],[s*1.756,1.721,2.026],.04,oak)
   c.rod([s*1.756,1.319,1.51],[s*1.756,1.719,2.03],.041,trim)
   const p=c.at(2.254*s,0,2.176)
   p.cyl(.109,.166,.421,iron,0,.213,0)
   p.cyl(.391,.391,.075,clay,0,.456,0)
   mug(p.at(.065,.495,.1),.21)
   for(const a of A){
     p.cyl(.159,.16,.064,0x29b68a,a*.545,.26,0)
     p.cyl(.056,.104,.26,iron,a*.545,.132,0)
   }
 }
 mug(b.at(0,2.321,.469),1.25)
 for(let i=0;i<4;i++){
   const x=-1.92+i*.367
   bush(b,x,2.31,.812,.58,1)
   creeper(b,x,2.28,1.609,.32+random()*.4)
 }
 slab(b,.608,.88,.693,clay,1.704,2.598,-.704)
 slab(b,.709,.138,.784,trim,1.704,3.068,-.704)
}
function dorm(c,b){
 pitch(b,5,.912)
 for(let s of A){
   const d=b.at(s*1.42,2.414,1.134)
   slab(d,.92,.68,.77,trim,0,.156,0)
   frame(d,0,.142,.385,.575,.4,white,lit,0)
   gable(d,0,.51,0,.526,.355,.93,clay)
   for(let a of A)block(d,a*.258,.728,0,.71,.11,1.19,slate,{rz:-a*.581})
 }
 slab(b,.443,.969,.565,clay,.809,2.993,-.71)
 slab(b,.567,.154,.69,trim,.808,3.532,-.71)
 for(let x of [-1.58,1.58]){
   block(c,x,.493,1.708,1.333,.162,.338,oak)
   for(let i=0;i<8;i++){
     plant(c,x-.527+i*.15,.57,1.735,.189,5)
     flower(c,x-.527+i*.15,.713,1.746,.066,i)
   }
 }
}
function studio(c,b){
 const colors=[0xed4777,0xff803a,0xffca37,0x29c880,0x2bbedc,0x5b73ce,0xa84eb9]
 slab(b,5.117,.29,3.22,slate,0,2.224,0)
 for(let i=0;i<7;i++){
   const x=(i-3)*.672
   b.box(.656,.145,2.702,colors[i],x,2.434,.034,{rx:.19,r:.038})
   block(c,x,1.969,1.635,.659,.127,.382,colors[i])
 }
 const palette=b.at(-.21,2.715,.768)
 palette.blob(.861,0xffbc66,0,0,0,{sy:.78,sz:.16,detail:3,rz:.287})
 for(let j=0;j<7;j++){
   const u=j*.68+.55
   palette.blob(.128,colors[j],Math.cos(u)*.59,Math.sin(u)*.44,.107,{sz:.51})
 }
 palette.blob(.157,slate,.29,-.145,.124,{sz:.25})
 for(let s of [1,1.45]){
   const brush=b.at(s,2.395,.54)
   brush.rod([0,0,0],[.37,1.374,0],.061,oak)
   brush.rod([.29,1.1,0],[.387,1.434,0],.096,white)
   brush.cone(.14,.461,s===1?0xff4974:0x41d1d9,.448,1.644,0,{rz:-.24})
 }
 const easel=c.at(-2.335,0,2.098,.27)
 for(let s of A)easel.rod([s*.323,0,0],[0,1.151,0],.038,oak)
 easel.rod([0,1,0],[0,0,-.29],.034,oak)
 slab(easel,.692,.571,.048,white,0,.755,.078)
 block(easel,0,.75,.107,.561,.446,.015,0x48bbbb)
 easel.cyl(.146,.146,.02,0xffba49,.058,.796,.122,{rx:pi/2})
}
export function buildVenue(c,b,i){
 shell(c,i)
 ;[library,lab,arena,cafe,studio,dorm][i](c,b)
}
