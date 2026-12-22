import * as T from 'three'
import {mat} from 'kit'
import {pi,tau,pick,random} from 'studio'
import {block as B,pole as P,sides,path} from 'stone'
import {pearl,stone,steel,slate,navy,gold,coral,blue,sign,windowMat} from 'forum'

export const stadium=[.31,1.543,14.392,10.032,.729]
export const running=[-13.534,1.368,10.961,6.349,.698]
export const swimming=[12.372,7.153,8.819,6.507,.761]
export const local=([x,z,,,r],u,v)=>[x+Math.cos(r)*u+Math.sin(r)*v,z-Math.sin(r)*u+Math.cos(r)*v]
export const limestone=0xe8e2cb,concrete=0xb9bab4,deck=0x8a929a,sky=0xb6d5dc,red=0xbf5839
const fans=[0x396c9a,0xd45339,0xffc05f,0xf6eece,0x447476,0x355274,0xef9c63,0xfcf7e8,0x4ba0bc]
const hair=[0x51382e,0xdd986c,0x975a39,0x222940]
export function crowd(c,x,y,z,scale=1){
 const a=c.at(x,y,z,0,scale)
 B(a,0,.082,0,.112,.16,.097,pick(fans))
 a.blob(.064,pick(hair),0,.206,0,{detail:0,sy:1.126})
}
export function flood(c,x,z,h=3.361,angle=0){
 const a=c.at(x,0,z,angle)
 P(a,0,h/2,0,.041,h,steel)
 P(a,0,.117,0,.11,.208,concrete)
 B(a,0,h,0,.864,.527,.065,slate,{rx:.197})
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)B(a,i*.155,h+j*.15,.047+.03*j,.119,.112,.05,pearl,{rx:.197})
}
export function flag(c,x,y,z,col=coral){
 P(c,x,y+.39,z,.014,.792,steel)
 c.blob(.03,gold,x,y+.8,z)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,-.219,0,.211,-.148,.076, .211,-.148,.076,.394,-.193,.024,.211,-.045,.076,0,0,0,.211,-.148,.076,.211,-.045,.076],3))
 g.computeVertexNormals()
 c.add(g,mat(col,{side:T.DoubleSide}),x,y+.774,z)
}
export function pitch(c){
 B(c,0,.049,0,8.837,.094,5.404,0x68a348)
 for(let j=-5;j<=5;j++)B(c,.787*j,.099,0,.788,.012,5.28,j%2?0x82b353:0x90bc59)
 function mark(x,z,X,Z){path(c,x,z,X,Z,.029,pearl,.113,.011)}
 for(const s of sides){
   mark(-4.061,s*2.292,4.061,s*2.292)
   mark(4.061*s,-2.292,4.061*s,2.292)
   for(const [len,d] of [[1.323,1.604],[.515,1.195]]){
     for(let j of sides)mark(s*4.061,j*d,(4.061-len)*s,j*d)
     mark((4.061-len)*s,-d,(4.061-len)*s,d)
   }
   P(c,s*3.031,.121,0,.05,.013,pearl)
   const goal=c.at(s*4.063,.12,0,s>0?-pi/2:pi/2)
   for(let k of sides){
     P(goal,.979*k,.438,0,.032,.888,pearl)
     goal.rod([k*.979,.878,0],[k*.979,.058,-.329],.016,pearl)
   }
   B(goal,0,.876,0,2.021,.059,.056,pearl)
   for(let j=-9;j<=9;j++)goal.rod([j*.102,.845,-.021],[j*.102,.018,-.326],.006,pearl)
   for(let j=0;j<=7;j++)B(goal,0,.077+j*.101,-.302+j*.037,1.938,.009,.009,pearl)
 }
 mark(0,-2.292,0,2.292)
 c.torus(.632,.016,pearl,0,.117,0,{rx:pi/2,n:42})
 P(c,0,.123,0,.06,.015,pearl)
}
// A stadium curve has two semicircular ends joined by straight touchlines.
function rimPoint(i,r){
 i%=36
 const s=i<18?1:-1,n=i%18
 if(n<6)return [s*(n/3-1)*2.212,s*r]
 const a=(n-6)*pi/12
 return [s*(2.212+Math.sin(a)*r),s*Math.cos(a)*r]
}
function sector(c,j,r){
 const a=rimPoint(j,r),b=rimPoint(j+1,r)
 const dx=b[0]-a[0],dz=b[1]-a[1]
 return [c.at((a[0]+b[0])/2,0,(a[1]+b[1])/2,-Math.atan2(dz,dx)),Math.hypot(dx,dz)]
}
export function stadiumBowl(c,mini=false){
 pitch(c)
 for(let j=0;j<36;j++){
   const [a,w]=sector(c,j,5.011)
   const tunnel=[2,3,11,12,20,21,29,30].includes(j)
   const billboard=j===11||j===29
   const canopy=j<9||j>=16&&j<27||j>=34
   const band=(r,y,h,d,m)=>{
     const [u,l]=sector(c,j,r)
     B(u,0,y,0,l+.046,h,d,m)
   }
   band(5.087,1.169,2.338,.092,slate)
   band(5.16,.541,.955,.094,windowMat)
   band(5.193,1.583,.833,.116,windowMat)
   for(let h of [.172,.988,1.333,1.898,2.229])band(5.242,h,.103,.16,limestone)
   const [x,z]=rimPoint(j,5.221),[X,Z]=rimPoint(j,5.547)
   c.rod([x,.033,z],[X,2.514,Z],.122,limestone)
   band(5.224,2.467,.178,.269,pearl)
   if(tunnel){
     B(a,0,.479,.327,w+.031,.954,.89,limestone)
     B(a,0,.504,.781,w-.042,.918,.04,navy)
     B(a,0,.451,.811,w-.143,.839,.035,windowMat)
     B(a,0,.448,.838,.032,.849,.03,steel)
     B(a,0,1.024,.473,w+.143,.143,1.009,pearl)
   }
   for(let n=0;n<10;n++){
     const upper=n>5,r=3.075+.186*n+(upper?.193:0)
     const h=.37+.183*n+(upper?.317:0)
     const [u,l]=sector(c,j,r)
     B(u,0,h*.5,0,l+.053,h,.214,n%2?concrete:stone)
     if(n===0)B(u,0,.192,-.111,l+.016,.278,.034,[blue,coral,0x347672,gold][j%4])
     if(n===6)B(u,0,h-.118,-.139,l+.024,.265,.314,slate)
     if(tunnel&&!upper&&n>1){
       B(u,0,h+.046,0,l-.072,.091,.189,n===5?navy:limestone)
       continue
     }
     if(!mini||n%2===0){
       const seats=Math.floor(l/.143)
       for(let k=0;k<seats;k++)if(random()<.83){
         crowd(u,((k+.5)/seats-.5)*(l-.089),h,.009,.793+random()*.12)
       }
     }
   }
   if(canopy){
     // Taper the roof bays so the seams converge over the curved end stands.
     const pt=(n,r,y)=>{const [x,z]=rimPoint(n,r);return [x,y,z]}
     const roof=(r,R,h,H,m)=>{
       const p=[pt(j,r,h),pt(j+1,r,h),pt(j+1,R,H),pt(j,R,H)]
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute([0,3,2,2,1,0,0,1,2,2,3,0].flatMap(i=>p[i]),3))
       g.computeVertexNormals()
       c.add(g,m,0,0,0)
       c.rod(p[0],p[3],.023,steel)
       c.rod(p[0],p[1],.036,pearl)
     }
     roof(3.001,3.92,2.721,2.854,sky)
     roof(3.92,5.583,2.854,2.681,pearl)
     c.rod([X,2.304,Z],pt(j,5.583,2.699),.071,stone)
     c.rod(pt(j,5.583,2.671),pt(j+1,5.583,2.671),.052,stone)
   }
   if(!mini&&j%3===0)flag(c,X,canopy?2.711:2.547,Z,[coral,blue,gold][j/3%3])
   if(billboard){
     const screen=a.at(w*.495,0,.274,pi)
     for(let k of sides)P(screen,k*.531,2.589,0,.056,.623,steel)
     sign(screen,'0    :    0',0,3.043,0,1.73,.748,navy,false)
   }
 }
 if(!mini)for(const n of [6,15,24,33]){
   const [x,z]=rimPoint(n,5.341)
   flood(c,x,z,3.858,Math.atan2(-x,-z))
 }
}
