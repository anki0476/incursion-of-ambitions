import * as T from 'three'
import {mat,canvasTexture} from 'kit'
import {pi,glow,random,pick} from 'studio'
import {block as B,pole as P,slab,face,sides,iron,brass} from 'stone'
import {person} from 'quad'
import {pot} from 'market'
export const toast=0xc38051,oak=0x7e482c,walnut=0x583227,linen=0xffe0af,slate=0x344359,trim=0xbfc0b3
export const gold=glow(0xffc15a,2.6),light=glow(0xffda8c,1.54)
const glass=mat(0x25415b,{roughness:.3}),lit=glow(0xffae51,.94),bright=glow(0xffda86,1.066)
function tileMap(w,h,paint){
 const texture=canvasTexture(w,h,paint)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 return texture
}
const brick=mat(0xffffff,{map:tileMap(512,512,p=>{
 p.fillStyle='#bb9180';p.fillRect(0,0,512,512)
 for(let j=0;j<32;j++)for(let k=-1;k<16;k++){
   p.fillStyle=pick(['#b46143','#aa553a','#a5533d','#ae5d47','#b4654b','#9f503a'])
   p.fillRect(k*32+j%2*16,j*16,31,15)
 }
})})
const shingles=mat(0xffffff,{map:tileMap(512,256,p=>{
 p.fillStyle='#192337';p.fillRect(0,0,512,256)
 for(let j=0;j<16;j++)for(let k=-1;k<22;k++){
   p.fillStyle=pick(['#374559','#37485f','#41546d','#3d5066','#3d4e61'])
   p.fillRect(k*24+j%2*12,j*16,23,14)
 }
})})
function panel(c,x,y,z,w,h,d,color,rot={}){
 const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv,n=geo.attributes.normal
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*(n.getX(j)?d:w)/4.3,uv.getY(j)*(n.getY(j)?d:h)/(color===brick?4.3:2.51))
 c.add(geo,color,x,y,z,rot)
}
const bloom=new T.MeshBasicMaterial({map:canvasTexture(96,96,p=>{
 const g=p.createRadialGradient(48,48,0,48,48,48)
 for(const [q,a] of [[0,.62],[.23,.29],[.6,.075],[1,0]])g.addColorStop(q,'rgba(255,158,56,'+a+')')
 p.fillStyle=g;p.fillRect(0,0,96,96)
}),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
const plane=new T.PlaneGeometry(1,1)
export function pool(c,x,y,z,w,d=w){c.add(plane,bloom,x,y,z,{rx:-pi/2,sx:w,sy:d})}
export function halo(c,x,y,z,w){c.add(plane,bloom,x,y,z,{ry:-pi/4,sx:w,sy:w})}
export function lights(c,w,h,dip=.28,n=11){
 const f=t=>h-4*dip*t*(1-t)
 for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n,x=w*(t-.5),y=f(t)
   c.rod([x,y,0],[w*(u-.5),f(u),0],.012,iron)
   P(c,x,y-.041,0,.024,.077,iron)
   c.blob(.051,j%3?light:gold,x,y-.113,0,{sy:1.252})
   halo(c,x,y-.113,0,.472)
 }
}
export function rail(c,w,y,h=.64){
 for(const v of [y+h,y+.119])B(c,0,v,0,w,.053,.064,oak)
 const n=Math.ceil(w/.171)
 for(let j=0;j<=n;j++){
   const l=j%5===0||j===n?.067:.026
   B(c,w*(j/n-.5),y+h/2,0,l,h,l,walnut)
 }
}
function windowBay(c,x,y,w,h,material){
 const a=c.at(x,y,0)
 B(a,0,0,0,w+.084,h+.084,.058,trim)
 B(a,0,0,.041,w,h,.036,material)
 for(let i=-1;i<=1;i++)B(a,w*.49*i,0,.071,.029,h,.029,oak)
 B(a,0,h*.156,.073,w,.032,.036,oak)
 B(a,0,-h*.515,.056,w+.139,.063,.146,trim)
}
function door(c,w){
 B(c,0,1.055,.031,w,1.525,.101,walnut)
 for(const s of sides){
   B(c,s*w*.296,1.193,.097,w*.311,.877,.037,lit)
   B(c,s*.067,.975,.114,.032,.213,.036,brass)
   B(c,s*(w*.5+.153),1.121,.721,.114,1.719,.118,trim)
   B(c,s*(w*.5+.153),.46,.721,.18,.304,.178,linen)
 }
 B(c,0,1.953,.491,w+.794,.144,1.121,slate,{rx:.112})
 B(c,0,1.855,.445,w+.591,.071,.845,oak)
 P(c,0,1.806,.613,.14,.053,light)
 for(let j=0;j<4;j++)B(c,0,.28-.078*j,.43+j*.222,w+.775,.108,.831,trim)
 pool(c,0,.347,.596,2.7,1.747)
 pool(c,0,.077,1.632,2.219)
}
function facade(c,w,h,entrance,skip){
 const n=Math.max(2,Math.round(w/1.223))
 for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   for(let k=0;k<2;k++){
     if(entrance&&!k&&Math.abs(x)<1.076||skip&&k===1)continue
     windowBay(c,x,h*(.318+.427*k),.548,.793,random()<.54?(random()>.53?bright:lit):glass)
   }
 }
 if(entrance)door(c,1.243)
}
export function peak(c,w,d,h,crest=1.015,dormers=false){
 const span=d*.5+.125,l=Math.hypot(span,crest),angle=Math.atan2(crest,span)
 for(const k of sides){
   panel(c,0,h+crest/2,k*span/2,w+.269,.121,l+.087,shingles,{rx:k*angle})
   B(c,0,h-.055,k*span,w+.268,.094,.092,trim)
   const g=c.at(k*(w*.5+.013),h,0,k*pi/2)
   face(g,[[-d/2,-.067],[d/2,-.067],[0,crest]],.026,0xa75a40)
   for(let s of sides)B(g,s*span/2,crest/2,.111,l+.083,.105,.117,slate,{rz:-s*angle})
   if(crest>.761)windowBay(g,0,.304,.31,.362,glass)
   if(!dormers)continue
   const count=Math.floor(w/1.759)
   for(let j=0;j<count;j++){
     const a=c.at(w*((j+.5)/count-.5),h,k*(span-.398),k===1?0:pi)
     B(a,0,.414,-.264,.704,.651,.564,slate)
     for(let s of sides)B(a,s*.202,.854,-.398,.506,.085,.912,slate,{rz:-s*.54})
     face(a,[[-.342,.68],[.342,.68],[0,.96]],.021,slate)
     windowBay(a,0,.483,.381,.421,random()<.79?lit:glass)
   }
 }
 B(c,0,h+crest+.052,0,w+.325,.099,.113,slate)
}
function wing(c,w,d,{entry=false,attic=false,chimney=false,flat=false,h=2.882}={}){
 panel(c,0,h/2,0,w,h,d,brick)
 B(c,0,.098,0,w+.112,.245,d+.099,0x897866)
 B(c,0,h-.071,0,w+.095,.083,d+.11,trim)
 for(let s of sides){
   facade(c.at(0,0,s*d/2,s===1?0:pi),w,h,entry&&s>0,flat&&h<2)
   facade(c.at(s*w/2,0,0,s*pi/2),d,h,false,flat&&h<2)
 }
 if(flat){B(c,0,h,0,w+.072,.122,d+.074,oak);return}
 peak(c,w,d,h,Math.min(1.178,d*.39),attic)
 if(chimney){
   const a=c.at(-w*.36,h+.789,-.65)
   panel(a,0,0,0,.511,1.766,.471,brick)
   B(a,0,.923,0,.618,.116,.558,trim)
   B(a,0,.998,0,.393,.057,.343,iron)
 }
}
export function couch(c,w=1.625,col=0xe6c89e){
 slab(c,0,.206,0,w,.313,.684,oak)
 slab(c,0,.502,-.299,w,.595,.142,oak)
 for(let k of sides){
   slab(c,k*(w/2-.071),.391,0,.149,.424,.709,oak)
   slab(c,k*(w-.281)/4,.382,.029,(w-.29)/2,.161,.592,col,.068)
   slab(c,k*(w-.281)/4,.607,-.156,(w-.29)/2,.377,.219,col,.068)
 }
}
function terrace(c,w,d,scope){
 for(let j=0;j<22;j++)B(c,(j-10.5)*w/22,0,0,w/22-.009,.12,d,toast)
 for(let s of sides){
   rail(c.at(0,.05,s*d/2),w,.011)
   rail(c.at(s*w/2,.05,0,pi/2),d,.011)
   for(let k of sides)B(c,s*w/2,1.032,k*d/2,.069,2.106,.067,oak)
   lights(c.at(0,0,s*d/2),w,2.081,.423)
   lights(c.at(s*w/2,0,0,pi/2),d,2.081,.302)
   pot(c,s*(w/2-.43),.069,d/2-.386,1.269)
 }
 couch(c.at(-w*.19,.057,-d/2+.532),1.89)
 couch(c.at(w/2-.507,.057,-d*.139,-pi/2),1.73,0xbbd0bc)
 pool(c,0,.074,0,5.776)
 if(scope){
   const a=c.at(-.527,.052,.55,.593)
   for(let j=0;j<3;j++)a.rod([0,.913,0],[.355*Math.sin(2.095*j),0,.355*Math.cos(2.095*j)],.027,iron)
   a.rod([0,.897,-.423],[0,1.257,.438],.105,0x91bacc)
   a.rod([0,1.221,.355],[0,1.277,.493],.143,iron)
   person(c,.123,.869,1.72)
 }else person(c,0,.639,1.596)
}
export const halls=[
 [-3.509,-15.403,10.183,2.735,0,{attic:true}],
 [-7.247,-11.209,5.773,2.727,pi/2,{attic:true,chimney:true}],
 [.21,-11.209,5.773,2.727,pi/2,{attic:true}],
 [-13.826,-2.441,8.68,2.675,0,{attic:true,chimney:true}],
 [-16.869,1.312,4.898,2.595,-pi/2,{entry:true,attic:true}],
 [-16.568,5.013,3.208,2.661,0,{attic:true}],
 [-11.745,5.013,4.021,2.665,0,{entry:true,attic:true,chimney:true}],
 [-12.449,1.315,3.336,3.186,0,{flat:true,h:1.453}]
]
for(let k of sides){
 const x=k>0?13.185:12.755,z=k>0?5.363:-4.187
 for(let j of sides)halls.push([x-.171,z+j*2.778,5.074,2.377,0,{chimney:j===k}])
 halls.push([x,z,4.469,3.257,0,{flat:true,h:k>0?1.675:2.804}])
}
export const hallBlocks=halls.map(([x,z,w,d,r])=>[x,z,...(r?[d,w]:[w,d])])
export function residences(c){
 for(const [x,z,w,d,r,opt] of halls)wing(c.at(x,0,z,r),w,d,opt)
 terrace(c.at(-12.449,1.526,1.315),3.314,3.173,false)
 for(let k of sides){
   const x=k>0?13.185:12.755,z=k>0?5.363:-4.187,h=k>0?1.748:2.871
   terrace(c.at(x,h,z,-pi/2),3.271,4.472,k<0)
   door(c.at(x-2.249,0,z,-pi/2),1.496)
 }
 const a=c.at(-3.509,0,-11.657)
 B(a,0,.128,0,4.946,.244,4.788,toast)
 for(let j=0;j<24;j++)B(a,(j-11.5)*.201,.256,0,.186,.026,4.682,oak)
 for(let s of sides){
   lights(a.at(0,0,s*1.423),4.996,2.12,.643,13)
   rail(a.at(s*1.665,0,2.384),1.406,.255)
   pot(a,s*1.735,.261,1.879,1.19)
   for(let j=-1;j<=1;j++){
     const b=a.at(s*1.567,.265,j*.98)
     P(b,0,.26,0,.068,.51,oak)
     P(b,0,.524,0,.367,.055,toast)
     person(b,s*.446,0,1.537)
   }
 }
 pool(a,0,.289,0,6.384)
 for(let j=0;j<3;j++)B(a,0,.199-.073*j,2.466+j*.187,1.769,.088,.204,trim)
 for(const [x,z,w,d,r] of hallBlocks){
   for(let n=0;n<Math.floor(w*1.35);n++){
     const u=x-w*.5+.364+n*.716
     if(Math.abs(u+11.745)<1.36&&z>4)continue
     if(z< -14&&Math.abs(u-x)<2.548)continue
     c.blob(.408,0x366346,u,.267,z+d/2+.246,{sy:.937})
   }
 }
}
