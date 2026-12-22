import * as T from 'three'
import {mat,group,Batch,Ctx} from 'kit'
import {glow,letters,pi,tau,random,pick} from 'studio'
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12)
export const sandstone=0xe8ce9c,light=0xffeac1,shade=0xa58669,dark=0x433842,iron=0x304153,brass=0xd39547,slate=0x485571,oak=0xa95631
export const pane=mat(0x224e66,{roughness:.31,emissive:0xffb048,emissiveIntensity:0})
export const lamp=glow(0xffd780,.4)
export const sides=[-1,1]
export function block(c,x,y,z,w,h,d,m,o={}){c.add(cube,m,x,y,z,{sx:w,sy:h,sz:d,...o})}
export function pole(c,x,y,z,r,h,col,o={}){c.add(round,col,x,y,z,{sx:r,sy:h,sz:r,...o})}
export function section(root,paint,site){
 const g=group(root),batch=new Batch()
 batch.site=site
 paint(new Ctx(batch),g)
 batch.flush(g)
 return g
}
export function slab(c,x,y,z,w,h,d,col,r=.035){c.box(w,h,d,col,x,y,z,{r})}
export function path(c,x,z,X,Z,w,col=0xe4d1b3,y=.013,depth=.042){
 const dx=X-x,dz=Z-z
 block(c,(x+X)/2,y,(z+Z)/2,Math.hypot(dx,dz),depth,w,col,{ry:-Math.atan2(dz,dx)})
}
export function face(c,pts,depth,col,z=0){
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 shape.closePath()
 c.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),col,0,0,z)
}
export function roof(c,w,d,y,h,m=slate,hip=.55){
 const a=w/2,b=d/2,l=Math.max(.01,a-b*hip)
 const corners=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-l,h,0],[l,h,0]]
 const triangles=[3,2,5,3,5,4,0,4,5,0,5,1,0,3,4,2,1,5]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(triangles.flatMap(i=>corners[i]),3))
 g.computeVertexNormals();c.add(g,m,0,y,0)
 block(c,0,y-.032,0,w,.085,d,iron)
 block(c,0,y+h,0,l*2+.1,.048,.07,iron)
}
function windowBay(c,x,y,z,w,h,hero){
 block(c,x,y,z,w+.095,h+.11,.05,shade)
 block(c,x,y,z+.029,w,h,.025,pane)
 block(c,x,y-h*.5-.032,z+.03,w+.15,.058,.141,light)
 block(c,x,y+.07*h,z+.053,w,.026,.036,hero?iron:light)
 block(c,x,y,z+.053,.022,h,.032,hero?iron:light)
 if(hero){
   block(c,x,y+h*.5+.056,z+.025,w+.15,.075,.125,light)
   for(const s of sides)block(c,x+s*(w/2+.025),y,z+.043,.052,h+.08,.069,sandstone)
   for(const k of [-.25,.31])block(c,x,y+h*k,z+.053,w,.024,.034,iron)
 }
}
function glazing(c,w,d,h,n,m,floors,style,skip=false){
 for(const s of sides)for(let axis=0;axis<2;axis++){
   const count=axis?m:n,width=axis?d:w,wall=axis?w:d
   const ctx=c.at(axis?s*w/2:0,0,axis?0:s*d/2,axis?s*pi/2:(s<0?pi:0))
   const gap=(width-.32)/count
   for(let i=0;i<count;i++){
     const x=(i-(count-1)/2)*gap
     if(!axis&&s===1&&skip&&Math.abs(x)<1.48)continue
     for(let j=0;j<floors;j++){
       const size=(h-.4)/floors
       windowBay(ctx,x,.32+(j+.5)*size,0,gap*(style?.54:.48),size*(style?.74:.61),style)
     }
     if(style)block(ctx,x-gap*.5,.14+h/2,.04,.094,h-.25,.079,sandstone)
   }
 }
}
function hvac(c,x,y,z){
 block(c,x,y+.086,z,.58,.172,.38,0xbdb8af)
 for(const s of sides)pole(c,x+s*.14,y+.176,z,.108,.019,iron)
 for(let j=0;j<4;j++)block(c,x,y+.04+j*.032,z+.19,.52,.012,.016,slate)
}
function portico(c,w,h,d,count){
 const depth=d/2
 for(const s of sides){
   const a=c.at(0,0,s*depth,s<0?pi:0)
   block(a,0,h-.24,0,w,.41,.19,light)
   face(a,[[-w/2,h-.052],[w/2,h-.052],[0,h+.78]],.075,sandstone,.05)
   face(a,[[-w*.4,h+.024],[w*.4,h+.024],[0,h+.66]],.05,light,.125)
   block(a,0,h-.02,.1,w+.12,.075,.16,light)
 }
 for(const s of sides){
   const r=w/4+.05
   block(c,s*r,h+.414,0,Math.hypot(w/2+.2,.88),.112,d+.29,slate,{rz:-s*Math.atan2(.88,w/2+.2)})
   block(c,s*r,h+.366,depth+.135,Math.hypot(w/2+.2,.88),.122,.092,light,{rz:-s*Math.atan2(.88,w/2+.2)})
 }
 block(c,0,h-.27,0,w-.07,.32,d,light)
 block(c,0,h-.476,0,w+.07,.091,d+.093,sandstone)
 block(c,0,.29,0,w-.148,.58,d+.15,sandstone)
 for(let i=0;i<count;i++){
    const x=(i/(count-1)-.5)*(w-.59)
    const z=depth-.207
    block(c,x,.67,z,.357,.18,.362,shade)
    for(const y of [.764,.847,h-.681,h-.602])pole(c,x,y,z,.179,.081,light)
    c.cyl(.116,.147,h-1.505,light,x,(h+.24)*.5,z,{n:16})
    block(c,x,h-.563,z,.364,.106,.366,light)
 }
 for(let j=0;j<7;j++){
   block(c,0,.271-j*.0415,depth+.161+j*.15,w-.36,.56-j*.082,.185,0xe0caac)
 }
 for(const s of sides){
   block(c,s*(w/2-.228),.38,depth+.544,.31,.75,1.19,sandstone)
   block(c,s*(w/2-.228),.764,depth+.544,.37,.087,1.23,light)
   for(let j=0;j<4;j++)pole(c,s*.103,.71-j*.122,depth+.237+j*.268,.022,.48,iron)
   c.rod([s*.103,1,depth+.155],[s*.103,.55,depth+1.18],.027,iron)
 }
}
export function library(c){
 const w=9.4,d=3.68,h=3.26
 slab(c,0,h/2,0,w,h,d,sandstone)
 block(c,0,.27,0,w+.132,.54,d+.13,shade)
 for(let y of [.54,1.89,3.04,h])block(c,0,y,0,w+.22,.105,d+.22,light)
 glazing(c,w,d,h,10,4,2,true,true)
 for(const s of sides){
   for(const a of sides)block(c,s*(w/2-.123),1.761,a*(d/2-.025),.24,2.657,.26,light)
   for(let j=0;j<7;j++)block(c,s*(w/2+.068),.268,1.46-j*.486,.027,.188,.284,dark)
 }
 block(c,0,h+.009,0,w-.087,.056,d-.037,0x878587)
 for(const s of sides){
   block(c,0,h+.096,s*1.845,w+.215,.205,.138,light)
   block(c,s*4.69,h+.093,0,.12,.2,d,light)
   for(const j of [-1,1])hvac(c,s*3.44,h+.046,j*.587)
 }
 block(c,0,h+.451,0,3.73,.891,3.36,sandstone)
 for(const s of sides)for(let i=-1;i<=1;i++)windowBay(c.at(s*1.87,0,0,s*pi/2),i*.814,h+.526,0,.36,.31,false)
 block(c,0,h+.936,0,3.99,.16,3.62,light)
 block(c,0,h+1.021,0,3.568,.055,3.193,shade)
 const glass=mat(0x437f93,{roughness:.25,metalness:.13})
 const cap=c.at(0,h+1.073,0)
 roof(cap,2.836,2.394,0,.556,glass,1)
 for(const a of sides)for(let j=-3;j<=3;j++){
   cap.rod([j*.073,.579,0],[j*.472,.025,a*1.197],.014,light)
   if(Math.abs(j)<3)cap.rod([a*.232,.58,0],[a*1.421,.031,j*.398],.014,light)
 }
 for(const a of sides){
   block(cap,0,.299,a*.601,1.635,.03,.024,light)
   block(cap,a*.823,.299,0,.024,.031,1.224,light)
 }
 const front=c.at(0,0,d/2)
 block(front,0,1.571,.075,2.92,2.48,.094,shade)
 block(front,0,1.558,.134,2.574,2.139,.051,iron)
 for(const s of sides){
   block(front,s*1.002,1.562,.191,.438,1.96,.032,pane)
   const leaf=front.at(.741*s,0,.17,-s*1.08)
   block(leaf,-s*.326,1.553,0,.656,1.933,.105,oak)
   block(leaf,-s*.326,1.817,.055,.49,1.09,.016,pane)
   block(leaf,-s*.55,1.31,.08,.027,.303,.049,brass)
   block(front,s*1.862,1.66,.143,.15,.29,.151,lamp)
 }
 block(front,0,1.55,.155,1.3,1.974,.021,0x261c26)
 portico(front.at(0,0,.652),3.63,3.295,1.28,4)
 letters(front,'LIBRARY',0,3.056,1.405,2.335,0x392b2f,.287,.041)
 for(const s of sides){
   const ctx=c.at(s*3.192,0,d/2+.21)
   for(let i=-1;i<=1;i++)block(ctx,i*.889,.145,0,.87,.267,.375,shade)
   for(let i=-5;i<=5;i++)ctx.blob(.212,i%2?0x549548:0x7dba39,i*.214,.37,0,{sy:1.23})
 }
}
export function hall(c,w,d,h,m,style=0){
 const limestone=style===1,modern=style===2
 block(c,0,h/2,0,w,h,d,m)
 block(c,0,.192,0,w+.07,.38,d+.092,shade)
 block(c,0,.397,0,w+.094,.091,d+.126,sandstone)
 for(const s of sides)for(const a of sides)block(c,s*(w/2-.05),h/2,a*(d/2-.05),.17,h,.17,sandstone)
 block(c,0,h-.053,0,w+.19,.149,d+.19,light)
 const levels=limestone?2:3
 glazing(c,w,d,h,Math.round(w/.89),Math.max(2,Math.round(d/.88)),levels,limestone,true)
 const mid=c.at(0,0,d/2)
 block(mid,0,h/2,.045,2.696,h,.107,limestone?shade:sandstone)
 block(mid,0,.741,.118,.79,1.17,.029,iron)
 for(let j=0;j<3;j++)block(mid,0,.143-j*.049,.212+.137*j,1.35,.282-j*.097,.167,light)
 if(modern){
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)block(mid,i*.49,.55+j*1.05,.132,.467,.98,.065,pane)
   block(mid,0,1.56,.2,.962,.107,.573,iron)
   block(mid,0,.59,.185,.88,1.176,.094,iron)
   block(c,0,h+.02,0,w-.1,.07,d-.06,shade)
   for(const s of sides)for(let j=0;j<4;j++){
     block(c,s*(w/2-1.279),h+.149,-1+j*.658,1.685,.036,.572,0x27466e,{rx:.16})
     block(c,s*(w/2-1.279),h+.15,-1+j*.658,.042,.039,.575,light,{rx:.16})
   }
   roof(c.at(0,h+.098,0),2.282,2.7,0,.59,pane,0)
   for(let j=0;j<7;j++)for(const s of sides)c.rod([(j-3)*.382,h+.11,s*1.35],[(j-3)*.382,h+.706,0],.018,light)
   return
 }
 for(const s of sides)for(let j=0;j<levels;j++){
   if(j===0&&style)continue
   windowBay(mid,s*.737,.27+(j+.5)*(h-.32)/levels,.108,.61,(h-.46)/levels*.65,false)
 }
 if(limestone||style===3){
   const f=mid.at(0,0,.44,0,.73)
   portico(f,3.43,(h-.09)/.73,1.24,4)
   block(mid,0,1.221,.164,.919,1.384,.076,oak)
 }
 roof(c,w+.225,d+.246,h+.056,.715,slate)
 for(let i=-1;i<=1;i++){
   const x=i*(w/2-1.27)
   block(c,x,h+.25,d*.344,.462,.44,.428,light)
   block(c,x,h+.276,d*.344+.215,.251,.278,.017,pane)
   roof(c.at(x,0,d*.344),.556,.538,h+.488,.162,slate,0)
 }
}
export function clockTower(c){
 for(const [y,w,h,m] of [[.23,1.27,.46,shade],[1.943,1.118,3.64,sandstone],[3.531,1.208,.138,light],[4.032,1.236,.913,shade],[4.54,1.342,.123,light],[4.778,1.16,.424,iron],[5.051,1.347,.086,sandstone]])block(c,0,y,0,w,h,w,m)
 for(let i=0;i<4;i++){
   const b=c.at(0,0,0,i*pi/2)
   for(const a of sides){
     block(b,a*.47,1.838,.553,.156,3.667,.099,light)
     block(b,a*.175,2.344,.568,.126,1.38,.031,iron)
     for(let k=0;k<3;k++)block(b,a*(.095+k*.157),4.795,.594,.057,.468,.067,light)
   }
   block(b,0,.44,.574,.438,.911,.049,dark)
   pole(b,0,.882,.57,.226,.046,dark,{rx:pi/2})
   pole(b,0,4.047,.635,.423,.071,iron,{rx:pi/2})
   b.cyl(.362,.362,.022,light,0,4.047,.678,{rx:pi/2,n:32})
   for(let k=0;k<12;k++)block(b,Math.sin(k*pi/6)*.299,4.047+.299*Math.cos(k*pi/6),.696,.026,.073,.021,iron,{rz:-k*pi/6})
   for(const [x,y] of [[-.151,.103],[.103,.234]])b.rod([0,4.047,.704],[x,y+4.047,.704],.019,dark)
 }
 roof(c,1.42,1.42,5.152,1.29,slate,1)
 pole(c,0,6.467,0,.028,.455,brass)
}
