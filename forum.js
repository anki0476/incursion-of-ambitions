import * as T from 'three'
import {mat,canvasTexture} from 'kit'
import {pi,tau,random,pick,glow} from 'studio'
import {block as B,pole as P,slab,sides,iron,brass} from 'stone'
import {person} from 'quad'
import {table} from 'market'

export const pearl=0xfff6df,stone=0xdad9ce,steel=0xa2b0b5,slate=0x526980,navy=0x163354,
 aqua=0x38c9bb,coral=0xed6454,gold=0xffb72f,wood=0xb77343,blue=0x2c63ad
export const windowMat=mat(0x3d748e,{emissive:0xffaf60,emissiveIntensity:0,roughness:.28,metalness:.12})
const glass=mat(0x86cded,{transparent:true,opacity:.154,depthWrite:false,side:T.DoubleSide,roughness:.29})
const screen=glow(0x8ee9fa,.39),lit=glow(0x70efde,.67),dim=0x142742
const signs=new Map()
export function sign(c,text,x,y,z,w,h,bg=pearl,dark=true){
 const key=[text,w,h,bg,dark].join('|')
 if(!signs.has(key)){
   const map=canvasTexture(1024,Math.max(60,Math.round(1024*h/w)),(p,W,H)=>{
     p.fillStyle='#'+bg.toString(16).padStart(6,'0');p.fillRect(0,0,W,H)
     p.fillStyle=dark?'#102641':'#fff9df'
     p.textAlign='center';p.textBaseline='middle'
     p.font='900 '+Math.round(H*.747)+'px Arial'
     p.fillText(text,W*.5,H*.548,W*.913)
   })
   signs.set(key,mat(0xffffff,{map,emissive:0xffffff,emissiveIntensity:.19,emissiveMap:map}))
 }
 B(c,x,y,z,w+.079,h+.078,.112,slate)
 c.add(new T.PlaneGeometry(w,h),signs.get(key),x,y,z+.063)
}
export function solar(c,x,y,z,w,d){
 const angle=.211
 B(c,x,y+.236,z,w,.071,d,pearl,{rx:angle})
 B(c,x,y+.277,z,w-.089,.028,d-.083,0x30518b,{rx:angle})
 for(let j=-3;j<=3;j++)B(c,x+j*w/8,y+.301,z,.013,.014,d-.082,steel,{rx:angle})
 for(const k of [-1,0,1])B(c,x,y+.301-k*d*.0524,z+k*d*.244,w-.08,.013,.018,steel)
 for(let s of sides)B(c,x+s*w*.339,y+.104,z-d*.282,.047,.32,.061,steel)
}
function vent(c,x,y,z){
 B(c,x,y+.092,z,.646,.177,.591,steel)
 B(c,x,y+.197,z,.543,.052,.489,stone)
 P(c,x,y+.229,z,.192,.031,slate)
 for(let j=-2;j<=2;j++)B(c,x+.062*j,y+.251,z,.025,.017,.309,steel)
}
function facade(c,w,y,h,n){
 B(c,0,y,0,w,h,.095,windowMat)
 for(let j=0;j<=n;j++)B(c,w*(j/n-.5),y,.057,.043,h,.048,steel)
 B(c,0,y+h*.131,.058,w,.028,.034,steel)
 B(c,0,y-h/2,.093,w+.117,.094,.179,pearl)
}
export function blockhouse(c,w,d,levels=2,panels=true){
 const h=.239+levels*.986
 B(c,0,h/2,0,w,h,d,stone)
 B(c,0,.137,0,w+.073,.241,d+.064,slate)
 for(let i=0;i<4;i++){
   const a=c.at(0,0,0,i*pi/2),u=i%2?d:w,v=i%2?w:d
   for(let k=0;k<levels;k++)facade(a.at(0,0,v/2),u-.12,.608+.987*k,.73,Math.ceil(u/.626))
   B(a,0,h+.116,v/2,u+.16,.244,.163,pearl)
   for(let s of sides)B(a,s*(u/2-.045),h/2,v/2,.143,h,.139,pearl)
 }
 B(c,0,h+.051,0,w+.118,.096,d+.126,steel)
 if(panels)solar(c,0,h+.084,0,w*.836,Math.min(1.827,d*.821))
 else for(let j=-1;j<2;j++)vent(c,j*w*.29,h+.09,0)
 return h
}
function pyramid(c,r,y,h){
 c.add(new T.ConeGeometry(r*Math.SQRT2,h,4,1,false,pi/4),windowMat,0,y+h/2,0)
 for(let j=0;j<4;j++){
   const a=c.at(0,0,0,j*pi/2)
   for(let k=1;k<=5;k++){
     const q=k*.2
     a.rod([-r*q,y+h*(1-q)+.016,r*q],[r*q,y+h*(1-q)+.016,r*q],.019,steel)
   }
   for(let k=-5;k<5;k++)a.rod([k*r*.2,y+.014,r],[0,y+h+.012,0],k===-5?.056:.021,k===-5?pearl:steel)
 }
}
export function conference(c,arts){
 const core=c.at(0,0,0,pi/4)
 B(core,0,1.557,0,5.576,3.114,5.576,stone)
 B(core,0,3.125,0,5.832,.206,5.832,pearl)
 pyramid(core,2.664,3.218,1.346)
 for(let s of sides){
   const a=c.at(s*3.182,0,-.045,-s*pi/4)
   blockhouse(a,3.71,2.124,3,false)
   const wing=c.at(s*4.679,0,2.009,-s*pi/4)
   blockhouse(wing,4.463,2.679,2,false)
   blockhouse(wing.at(-s*.691,2.258,0),3.017,2.659,1)
   for(let m of sides)table(wing,s*1.58,m*.599,null,2,2.343,.69)
   for(let j=0;j<=12;j++){
     B(wing,s*2.19,2.471,(j/12-.5)*2.647,.036,.447,.022,slate)
     if(j<7)for(let k of sides)B(wing,s*(.865+j*.222),2.471,k*1.295,.02,.447,.028,slate)
   }
   B(wing,s*2.19,2.701,0,.062,.052,2.679,slate)
   for(let k of sides)B(wing,s*1.524,2.701,k*1.297,1.367,.052,.059,slate)
   B(c,s*1.736,1.574,2.587,.359,3.122,1.312,pearl)
   B(c,s*1.789,2.469,2.597,.471,1.412,1.498,stone)
 }
 B(c,0,1.61,2.992,3.356,3.206,2.258,stone)
 B(c,0,3.212,3.447,3.671,.215,1.379,pearl)
 facade(c.at(0,0,4.152),3.106,1.651,2.417,8)
 sign(c,arts?'ART GALLERY':'CONFERENCE CENTER',0,2.991,4.283,3.717,.496,arts?0x672f49:pearl,!arts)
 if(arts)arts.gallery(c)
 for(let j=0;j<6;j++){
   const h=.359-.054*j
   B(c,0,h*.5,4.188+j*.102,3.439+j*.118,h,.214,stone)
 }
 B(c,0,1.569,4.421,3.206,.127,.678,pearl)
 for(let s of sides)P(c,s*1.44,.937,4.629,.043,1.142,slate)
}
export function monitor(c,x,y,z,w=.465,m=screen){
 B(c,x,y+w*.297,z,w,w*.629,.054,dim)
 B(c,x,y+w*.308,z+.033,w*.899,w*.493,.017,m)
 B(c,x,y+.026,z+.109,w,.037,.241,iron)
 for(let j=0;j<3;j++)B(c,x,y+.048,z+.059+j*.042,w*.73,.012,.017,steel)
}
export function desk(c,w=2.036,players=true){
 for(let s of sides){
   for(let k of sides)B(c,s*(w/2-.111),.249,k*.257,.055,.508,.057,iron)
 }
 slab(c,0,.507,0,w,.104,.71,wood,.035)
 for(let j of sides){
   monitor(c,j*w*.238,.568,-.093,.443,j===1?screen:lit)
   const a=c.at(j*w*.238,0,.554)
   B(a,0,.299,0,.398,.093,.387,navy)
   B(a,0,.518,.157,.391,.442,.087,slate)
   P(a,0,.14,0,.033,.279,iron);P(a,0,.041,0,.148,.058,iron)
   if(players){
     P(a,0,.496,-.036,.155,.322,pick([blue,coral,slate,aqua,gold]))
     a.blob(.126,pick([0xdb976c,0xb16d49,0xf3bc89]),0,.761,-.068)
     a.blob(.129,dim,0,.811,-.05,{sy:.766})
   }
 }
 P(c,0,.639,.102,.056,.156,pearl)
}
export function display(c,w,h){
 B(c,0,0,0,w+.178,h+.154,.121,navy)
 B(c,0,0,.07,w,h,.026,screen)
 for(let j=-1;j<=1;j++)B(c,-.092*w,.183*j*h,.087,w*(.41+.094*j),.051*h,.016,0x468eac)
 for(let j=0;j<3;j++)B(c,w*(.175+.077*j),h*(j*.09-.129),.088,w*.053,h*(.199+j*.18),.016,j===2?blue:0x27b1ae)
}
export function hackHall(c,arts){
 // Glazed gable ends, one open roof bay and a lab full of occupied workstations.
 const w=9.317,d=5.843,h=2.512
 B(c,0,.102,0,w,.204,d,steel)
 B(c,0,.213,0,w,.056,d,stone)
 for(let m of sides){
   const f=c.at(0,0,m*d/2,m<0?pi:0)
   B(f,0,h/2,0,w,h,.028,glass)
   B(f,0,h,.01,w+.169,.135,.174,pearl)
   B(f,0,1.168,0,w,.064,.112,steel)
   for(let k=-6;k<=6;k++)B(f,w*k/12,h/2,0,k%3?.044:.099,h,.095,steel)
   const a=c.at(m*w/2,0,0,m*pi/2)
   B(a,0,h/2,0,d,h,.037,m===1?stone:glass)
   B(a,0,1.151,0,d,.072,.094,steel)
   for(let k=-3;k<=3;k++){
     const top=h+.895*(1-Math.abs(k/3))
     B(a,d*k/6,top/2,0,.064,top,.075,steel)
   }
   for(let k of sides){
     a.rod([0,h+.895,0],[k*d/2,h,0],.081,pearl)
     a.rod([k*d/2,h,0],[k*d/2,0,0],.074,pearl)
   }
 }
 for(let j=-3;j<=3;j++){
   const a=c.at(w*j/6)
   for(let k of sides)a.rod([0,h+.895,0],[0,h,k*d/2],j%2?.06:.035,pearl)
 }
 B(c,0,h+.881,0,w+.217,.111,.158,pearl)
 B(c,0,h+.447,-d/4,w,.025,3.064,glass,{rx:-.301})
 B(c,0,h+.464,-d/4,w,.057,.044,steel)
 if(arts)arts.glass(c)
 else for(let j=-1;j<=1;j++)for(const k of sides)desk(c.at(-1.074+k*1.309,.241,j*1.46,pi/2,.908))
 const stage=c.at(3.829,.239,0,-pi/2)
 B(stage,0,.103,0,5.57,.206,1.357,wood)
 if(arts)arts.poster(stage.at(0,1.415,-.691),1,2.772)
 else display(stage.at(0,1.415,-.691),2.772,1.353)
 for(let k of sides){display(stage.at(k*2.066,1.34,-.649,-k*.262),.919,.727);person(stage.at(0,.214,0),k*1.194,.162,1.42)}
 B(c,0,.766,d/2+.114,1.457,1.234,.236,pearl)
 facade(c.at(0,0,d/2+.24),1.181,.733,1.057,2)
 B(c,0,1.304,d/2+.296,1.502,.099,.567,slate)
 sign(c,arts?'GLASS STUDIO':'HACKATHON HALL',0,2.073,d/2+.118,3.517,.579,arts?0x24625c:pearl,!arts)
 B(c,0,.084,d/2+.414,1.64,.166,.315,stone)
}
function arc(c,r1,r2,y,h,a,b,m){
 const pts=[]
 for(let k=0;k<=24;k++)pts.push(new T.Vector2(r2*Math.sin(a+(b-a)*k/24),-r2*Math.cos(a+(b-a)*k/24)))
 for(let k=24;k>=0;k--)pts.push(new T.Vector2(r1*Math.sin(a+(b-a)*k/24),-r1*Math.cos(a+(b-a)*k/24)))
 const shape=new T.Shape(pts);shape.closePath()
 c.add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),m,0,y,0,{rx:-pi/2})
}
export function auditorium(c,open=false,arts){
 c.cyl(4.06,4.131,.179,stone,0,.088,0,{n:56})
 for(let j=0;j<4;j++){
   const r=2.137+j*.409,y=.211+j*.224
   arc(c,r,r+.431,.155,y,.833,tau-.833,open?0xc5bcae:wood)
   for(let k=0;k<=22;k++){
     if(k===5||k===11||k===17||k%7===4||random()<.17)continue
     const a=c.at(0,0,0,1.013+k*(tau-2.026)/22)
     const z=r+.174
     P(a,0,y+.33,z,.126,.246,pick([navy,blue,pearl,iron,0x9c613f]))
     a.blob(.091,0xdf996e,0,y+.542,z-.034)
     a.blob(.097,dim,0,y+.58,z-.022,{sy:.727})
     B(a,0,y+.296,z+.114,.246,.244,.058,navy)
   }
 }
 if(arts)arts.performance(c,open)
 else for(let s of sides){
   const a=c.at(s*.539,.181,.213,-s*.549)
   B(a,0,.281,0,.359,.527,.277,wood)
   B(a,0,.573,0,.471,.066,.332,0x82412c,{rx:.181})
   person(c,s*.805,-.132,1.494)
   if(open)desk(c.at(1.63*s,.18,1.55,s*2.436,.796),2.52)
 }
 if(open)return
 for(let j=0;j<30;j++){
   const a=c.at(0,0,0,j*tau/30),t=Math.min(j,30-j),h=t>7?2.968:1.968
   if(t>2){
     B(a,0,h/2,3.892,.836,h,.191,t<=8?windowMat:stone)
     if(t>8)B(a,0,2.13,3.784,.584,.743,.085,windowMat)
     B(a,0,h/2,3.999,.094,h,.112,pearl)
     for(let k of [.246,1.121,h])B(a,0,k,3.983,.847,.089,.171,stone)
   }
   if(t>=2)B(a,0,h+.061,3.886,.887,.205,.436,pearl)
 }
 const foyer=c.at(0,0,3.569)
 for(let j=0;j<4;j++)arc(foyer,.035,2.061-.124*j,.043+j*.087,.093,-pi/2,pi/2,stone)
 for(let k=-3;k<=3;k++){
   const a=foyer.at(0,0,0,k*pi/6)
   P(a,0,1.106,1.589,.083,1.751,pearl)
   P(a,0,.373,1.589,.134,.161,steel)
   if(Math.abs(k)<3)B(a,0,1.161,1.211,.681,1.574,.067,windowMat)
 }
 arc(foyer,1.346,1.746,1.943,.427,-pi/2,pi/2,pearl)
 for(let j=-7;j<=7;j++){
   const a=foyer.at(0,0,0,j*pi/14)
   for(let k=0;k<9;k++){
     const f=t=>[0,2.352+1.312*Math.sin(t*pi/18),1.617*Math.cos(t*pi/18)]
     a.rod(f(k),f(k+1),.021,pearl)
   }
 }
 for(let k=0;k<5;k++)foyer.torus(1.612*Math.cos(k*pi/10),.021,pearl,0,2.361+1.312*Math.sin(k*pi/10),0,{rx:pi/2,n:40})
 foyer.add(new T.SphereGeometry(1.594,36,14,0,tau,0,pi/2),windowMat,0,2.361,0,{sy:.819})
 sign(foyer,arts?'CONCERT HALL':'DEBATE FORUM',0,2.153,1.68,2.414,.419)
}
