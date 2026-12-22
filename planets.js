import * as T from 'three'
import {pi,tau,pick,random,glow,plant,flower} from 'studio'
import {buildVenue,neons} from 'architecture'
import {pole,block,slab,light,iron,oak,sides} from 'stone'
import {bench,tree,lightpost,hedge} from 'quad'

export const skyColors=[0x254d68,0x35335b,0x5f3045,0x245769,0x573857,0x253e59]
const covers=[0x42847d,0x547793,0xbd674b,0x86ba54,0xa47383,0x6dac89,0x5fa56b]
export function stars(root){
 const dots=[]
 for(let j=0;j<5400;j++){
   const p=new T.Vector3(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(45+random()*11)
   dots.push(p.x,p.y,p.z)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 root.add(new T.Points(g,new T.PointsMaterial({color:0xffedd8,size:.114,opacity:.84,transparent:true})))
}
const stone=[0x59384e,0x403454,0x655370,0x33314a]
function land(c,i,r){
 c.cyl(r,r-.18,.278,covers[i],0,-.131,0,{n:48})
 c.cyl(r-.16,r-.381,.435,stone[2],0,-.487,0,{n:48})
 c.cyl(r-.318,r-.23,.089,neons[i],0,-.679,0,{n:48})
 c.add(new T.SphereGeometry(r*.917,28,9,0,tau,pi/2,pi/2),stone[1],0,-.651,0,{sy:.669})
 for(let j=0;j<79;j++){
   const a=j*2.4,h=.166+random()*.789,d=(r-.28-h*.64)
   c.blob(h,pick(stone),Math.cos(a)*d,-.395-1.39*h,Math.sin(a)*d,{sy:1.24,detail:0})
 }
}
export function outpost(c,i){
 land(c,i,6.32)
 const venue=c.at(0,0,-1.636)
 buildVenue(venue,venue,i)
 for(let j=0;j<8;j++)for(let k=-2;k<=2;k++){
   block(c,k*.744,.023,.452+j*.564,.726,.064,.549,pick([0xc4917a,0xd4aa8e,0xe1ba91]))
 }
 for(const a of sides){
   for(let j=0;j<5;j++)tree(c,a*(2.126+j*.676),-4.74+j*.825,1.019+random(),i===5||i===1)
   hedge(c,a*2.17,.439,a*2.17,2.438,.384)
   lightpost(c,a*1.887,2.99)
   bench(c,a*2.497,3.684,a*.618)
   for(let j=0;j<5;j++)plant(c,a*(3.018+j*.24),0,3.342-j*.231,.424+random()*.292)
   const b=c.at(a*3.937,0,.679,-a*.68)
   if(i===1){
     for(let k=-1;k<=1;k++){
       const h=1+random()*1.242
       b.cyl(.27,.341,h,0x37385a,k*.704,h/2,.14)
       for(let y=.23;y<h;y+=.376)pole(b,k*.704,y,.14,.337,.068,neons[1])
       b.blob(.223,neons[1],k*.704,h,.14)
     }
   }else if(i===2){
     block(b,0,.013,0,2.211,.075,2.835,0xc37846)
     b.torus(.689,.024,light,0,.07,0,{rx:pi/2})
     pole(b,0,.979,-1.282,.054,1.979,iron)
     block(b,0,1.898,-1.111,1.141,.661,.091,light)
     b.torus(.292,.037,0xe54129,0,1.624,-.826,{rx:pi/2})
     b.blob(.221,0xeb7829,.479,.264,.644)
   }else if(i===3){
     pole(b,0,.55,0,.052,1.1,oak)
     pole(b,0,.862,0,.574,.073,oak)
     pole(b,0,1.561,0,.038,1.48,light)
     b.cone(1.153,.584,0xf26852,0,2.043,0,{n:10})
     for(let s of sides)pole(b,s*.781,.34,0,.311,.672,0x58c79b)
   }else if(i===4){
     for(let s of sides)b.rod([s*.728,0,0],[0,2.533,0],.053,oak)
     slab(b,0,1.382,0,1.545,1.737,.108,light)
     for(let j=0;j<7;j++)b.blob(.222+random()*.143,pick([0x19cbb3,0x4661dd,0xdd477a,0xfdac37]),(random()-.5)*1.029,1.334+(random()-.5)*1.334,.08,{sz:.14})
   }else{
     for(let j=0;j<8;j++)b.blob(.223,stone[j%4],.662*Math.cos(j*pi/4),.147,.662*Math.sin(j*pi/4))
     b.cone(.504,1.176,glow(0xff782c,1.22),0,.64,0,{n:6})
     b.cone(.274,1.472,glow(0xffcc67,1.49),0,.758,0,{n:6,rz:.241})
   }
 }
 c.cyl(1.144,1.205,.093,iron,0,.081,4.271,{n:36})
 c.torus(.959,.054,neons[i],0,.151,4.27,{rx:pi/2,n:42})
 c.torus(.648,.023,neons[i],0,.151,4.27,{rx:pi/2,n:42})
}
export {collision as disaster} from 'collision'

