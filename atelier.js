import * as T from 'three'
import {live} from 'kit'
import {pi,random,pick} from 'studio'
import {block as B,pole as P,slab,sides,iron,brass} from 'stone'
import {person} from 'quad'
import {shrub} from 'groves'
import {pot} from 'market'
import {pearl,stone,steel,wood,gold,windowMat,sign,conference} from 'forum'
import {arena} from 'arena'
import {prints,original} from 'prints'
const ink=0x313045,fir=0x25675f,pine=0x3d8773,rose=0xb34058,orange=0xeb7743,
  maple=0xba734d,lemon=0xffc740,orchid=0x83567e,cream=0xffedcf
const colors=[rose,orange,lemon,pine,orchid]
export const cherryTrees=[[-15.047,-1.782,.4],[-8.647,2.18,-.551],[8.876,-3.561,-.542],[9.684,4.652,.436],[-6.874,10.388,.147],[6.615,10.274,-.54],[-6.86,-9.975,.203],[15.471,2.718,-.46]]
function frame(c,m,w,h=w*2/3){
 B(c,0,0,0,w+.133,h+.126,.093,ink)
 B(c,0,0,.052,w+.088,h+.086,.024,cream)
 c.add(new T.PlaneGeometry(w,h),m,0,0,.067)
}
function poster(c,n,w){frame(c,prints[n],w)}
function easel(c,m,w=1){
 const a=c.at(0,0,0,0,w)
 for(const s of sides)a.rod([s*.422,0,.09],[s*.137,1.528,-.067],.037,maple)
 a.rod([0,.017,-.471],[0,1.401,-.074],.042,wood)
 B(a,0,.611,.081,1.213,.074,.155,wood)
 B(a,0,1.475,0,.183,.199,.105,maple)
 B(a,0,1.438,.059,.157,.066,.069,brass)
 frame(a.at(0,1.033,.052),m,1)
 for(let j=0;j<3;j++)B(a,.083*j-.384,.664,.117,.059,.046,.037,colors[j])
}
function sculpture(c,k=0){
 P(c,0,.206,0,.462,.402,stone)
 P(c,0,.447,0,.494,.081,pearl)
 P(c,0,.556,0,.254,.14,ink)
 for(let j=0;j<3;j++)c.torus(.457,.089,colors[(j*2+k)%5],0,.979+j*.213,0,{rx:.269+j*.489,ry:-.487+j*.787,sy:1.29,n:36})
 c.blob(.202,lemon,0,1.231,0)
}
function bunting(c,w,y){
 const f=x=>y+.43*(2*x/w)**2
 for(let j=0;j<16;j++){
   const x=w*(j/16-.5),u=x+w/16
   c.rod([x,f(x),0],[u,f(u),0],.015,ink)
   c.cone(.131,.24,colors[j%5],(u+x)/2,f((x+u)/2)-.112,0,{n:3,rx:pi,sz:.097})
 }
}
function gallery(c){
 const top=c.at(0,0,0,pi/4)
 for(let j=0;j<4;j++){
   const a=top.at(0,0,0,j*pi/2)
   B(a,0,3.035,2.832,5.764,.089,.117,rose)
   for(let k=-2;k<=2;k++){
     a.rod([k*1.057,3.323,2.534],[k*.067,4.587,.06],.044,colors[k+2])
   }
 }
 for(const s of sides){
   const wing=c.at(s*4.679,0,2.009,-s*pi/4)
   for(let j=-3;j<=3;j++){
     const h=1.847-.061*Math.abs(j)
     B(wing,j*.599,1.138,1.432,.168,h,.105,colors[(j+3+(s>0?0:2))%5])
   }
   B(wing,0,2.133,1.407,4.524,.086,.061,rose)
   const back=c.at(s*3.182,0,-.045,-s*pi/4)
   for(let j=-2;j<=2;j++)B(back,j*.644,3.131,0,.55,.075,1.893,colors[j+2])
   const outside=wing.at(s*2.281,1.14,0,s*pi/2)
   poster(outside,s===1?0:2,2.107)
   const entrance=c.at(1.949*s,0,3.587,s*.447)
   B(entrance,0,1.75,0,.68,2.443,.087,colors[s===1?3:0])
   for(let j=0;j<3;j++)P(entrance,0,1.133+j*.522,.054,.244-j*.061,.038,colors[(j+(s===1?1:2))%5],{rx:pi/2})
   pot(c,s*1.691,.107,4.773,.824)
 }
 // An orbit sculpture crowns the glass pyramid.
 P(c,0,4.517,0,.385,.182,brass)
 c.torus(.597,.08,rose,0,5.146,0,{ry:.481,n:42})
 c.torus(.73,.048,orange,0,5.146,0,{rx:1.204,ry:.421,n:36})
 c.blob(.333,gold,0,5.146,0,{detail:2})
}
function glass(c){
 for(let j=-1;j<=1;j++)for(let k of sides){
   const a=c.at(-1.031+k*1.551,.246,j*1.807,.231,.988)
   easel(a,prints[(j+k+3)%3])
   person(a,-.577,.37,1.418)
   P(a,.701,.24,.174,.218,.466,wood)
 }
 for(let j=0;j<7;j++){
   const x=(j-3)*1.548
   B(c,x,1.286,-2.971,.091,2.654,.088,colors[j%5])
   for(let k of sides)c.rod([x,3.462,0],[x,2.546,k*2.918],.051,colors[j%5])
 }
 for(let k of sides){
   const a=c.at(2.982*k,1.067,2.987)
   poster(a,k===1?0:1,1.687)
 }
}
function workshop(c,s){
 for(let j=-1;j<=1;j++){
   const a=c.at(s*1.434,.14,j*1.421)
   P(a,0,.227,0,.279,.441,wood);P(a,0,.474,0,.379,.092,cream)
   a.lathe([[.117,.523],[.121,.623],[.238,.806],[.196,.963],[.109,1.011],[.114,1.181],[.069,1.147],[.083,.856]],colors[2+j],0,0,0)
   a.torus(.227,.015,pearl,0,.839,0,{rx:pi/2})
   person(a,-.521,.16,1.473)
 }
}
function performance(c,open){
 if(open){
   sculpture(c.at(0,.172,.135,0,1.223),2)
   for(const s of sides)easel(c.at(s*1.483,.178,.847,-s*.649,.791),prints[s+1])
   return
 }
 const a=c.at(0,.183,.372,.456,1.216)
 for(const k of sides)for(const j of sides)P(a,k*.627,.257,j*.351,.064,.554,ink)
 slab(a,0,.571,0,1.569,.186,.942,ink,.044)
 for(let j=-9;j<=9;j++){
   B(a,j*.078,.689,.481,.074,.056,.225,pearl)
   if(j%3)B(a,.039+j*.078,.728,.403,.035,.045,.114,ink)
 }
 B(a,0,.931,-.133,1.573,.065,.832,ink,{rx:-.672})
 person(a,0,.846,1.496)
 for(const k of sides){
   B(c,k*1.26,.659,-.387,.431,.882,.429,ink)
   for(let j of sides)P(c,k*1.26,.657+.194*j,-.16,.149,.046,steel,{rx:pi/2})
 }
}
function exhibition(c,root){
 const a=c.at(0,0,11.928)
 B(a,0,.131,0,3.564,.231,1.204,wood)
 B(a,0,.045,.706,2.841,.093,.218,cream)
 for(const s of sides){
   P(a,s*1.717,1.528,-.217,.085,3.057,fir)
   P(a,s*1.717,3.061,-.217,.125,.135,brass)
   for(let j=0;j<3;j++)B(a,s*(1.468+.094*j),1.526,-.121,.114,2.446,.089,rose,{rz:-s*.023})
 }
 B(a,0,2.891,-.227,3.623,.174,.269,fir)
 frame(a.at(0,1.528,-.211),original,2.809)
 sign(a,'RIVER EXHIBITION',0,2.849,-.024,3.071,.361,fir,false)
 for(let k of sides){
   const b=c.at(k*2.541,0,11.997,-k*.239)
   P(b,0,.962,0,.031,1.926,wood)
   B(b,k*.215,1.313,0,.397,1.052,.033,k===1?pine:rose)
   b.torus(.137,.032,lemon,k*.215,1.396,.033)
   pot(a,k*1.474,.257,.357,.924)
 }
 for(let j=0;j<13;j++){
   const s=j%2===1?1:-1
   person(c,s*(1.747+random()*.821),13.297+random()*.612,1.24)
 }
 // Petals drift on either side of the painting, clear of the camera frame.
 const petals=Array.from({length:29},(_,j)=>live(root,new T.BoxGeometry(.081,.131,.013),colors[j%5]))
 root.userData.flutter=t=>petals.forEach((g,j)=>{
   const u=(t*.207+j*.697)%1
   g.position.set((j%2?1:-1)*(1.86+.523*Math.sin(j*3.27+.951*u)),.36+3.17*(1-u),11.749+.368*Math.cos(j*1.7+t))
   g.rotation.set(u*5+j,t+j*3,u*2+j)
 })
}
const arts={colors,poster,gallery,glass,workshop,performance,exhibition}
export function galleryModel(c){conference(c,arts)}
export function district(c,root){
 const tick=arena(c,root,arts)
 // Extend the park beyond the main lawn for narrow portrait screens.
 B(c,0,-.151,0,174,.135,174,0x97bf55)
 for(const s of sides){
   for(let j=0;j<3;j++){
     const a=c.at(s*(2.783+j*.604),0,8.339+j*.431,-s*.664,.75)
     easel(a,prints[(j+1)%3])
   }
   sculpture(c.at(s*5.664,0,5.368,-s*.394,1.027),s+1)
   const pole=c.at(s*5.315,0,-4.071,s*diag)
   bunting(pole,4.46,2.363)
   for(let k of sides)P(pole,k*2.23,1.386,0,.033,2.836,wood)
 }
 for(const [x,z,r] of cherryTrees){
   const a=c.at(x,0,z,r)
   P(a,0,.741,0,.075,1.525,wood)
   for(let j=0;j<7;j++){
     const u=.417*Math.cos(j*2.357),v=.465*Math.sin(j*2.357),h=1.467+j*.124
     a.rod([0,1.074,0],[u,h,v],.041,wood)
     shrub(a,u,h,v,.658,'sakura',false)
   }
 }
 return t=>{tick(t);root.userData.flutter(t)}
}
const diag=pi/4
export const artistViews=[
 {name:'Studio Planet',scene:'district',camera:[[0,62,104.882],[0,0,.882],10.279,1.746],portrait:[[0,65,86],[0,.19,1.33],13.883,1.254]},
 {name:'Art Gallery',scene:'district',camera:[[-6.549,7.819,16.787],[0,1.988,1.407],26.789,1.499]},
 {name:'Glass Studio',scene:'district',camera:[[-17.532,8.421,4.253],[-12.04,1.361,-5.686],29.741,1.475]},
 {name:'Concert Hall',scene:'district',camera:[[7.024,9.732,7.489],[12.668,1.334,-3.41],29.774,1.39]},
 {name:'Riverside show',scene:'district',camera:[[3.348,3.924,18.599],[0,1.426,12.123],32.411,1.452]},
 {name:'Clay Studio',scene:'district',camera:[[-15.532,4.371,12.863],[-11.869,1.019,6.481],33.47,1.37]},
 {name:'Painting room',scene:'painting',room:true,camera:[[-10.199,21.887,26.992],[0,1.111,0],26.771,1.322]},
 {name:'The easel',scene:'painting',room:true,camera:[[1.783,2.881,4.377],[0,1.551,-1.061],33.06,1.471]},
 {name:'Exhibition photo',scene:'district',camera:[[0,2.138,17.738],[0,1.258,11.791],38.561,1.148]}]

export const canvasDesk={title:'Paint a landscape',kind:'paint',x:0,z:1.09,object:[0,-.92,3.04,1.43],high:3.09}
export const paintBlocks=[canvasDesk.object,[0,-4.659,15.817,1.79],
 ...sides.flatMap(k=>[[k*4.385,-.745,3.482,1.505],[k*4.385,.413,.961,.831],[k*6.913,-.04,1.059,8.84],[k*4.68,3.687,2.92,1.219],[k*1.721,-.584,.544,.549]])]
function brushes(c,x,y,z,r=1){
 const a=c.at(x,y,z,0,r)
 P(a,0,.161,0,.142,.319,fir)
 a.torus(.14,.021,cream,0,.317,0,{rx:pi/2})
 for(let j=-2;j<=2;j++){
   const u=.091*j,v=.08*Math.sin(j*3.65),h=.702+.093*Math.cos(j*4.221)
   a.rod([0,.122,0],[u,h,v],.018,wood)
   a.rod([u*.842,h-.092,v],[u,h,v],.027,brass)
   a.blob(.032,colors[j+2],u,h+.044,v,{sy:2})
 }
}
function artTable(c,k){
 for(const s of sides)for(const t of sides)c.rod([s*1.357,0,t*.579],[s*1.247,1.099,t*.262],.068,wood)
 B(c,0,.51,0,2.697,.092,.087,wood)
 slab(c,0,1.098,0,3.424,.134,1.361,maple)
 B(c,0,1.192,0,1.14,.038,.871,cream,{ry:k*.169})
 for(let j=-2;j<=2;j++){
   const x=k*.953+.069*(j%2),z=j*.212
   P(c,x,1.291,z,.094,.252,colors[j+2])
   P(c,x,1.424,z,.096,.031,pearl)
   c.blob(.069,colors[j+2],x-k*.348,1.211,z,{sy:.267})
 }
 brushes(c,-k*1.128,1.172,-.133)
 B(c,0,1.229,.073,.756,.036,.049,ink,{ry:.64})
 for(const s of sides)for(const t of sides)P(c,s*.213,.319,1.183+.215*t,.041,.637,wood)
 P(c,0,.673,1.183,.391,.126,fir)
}
export function painting(c){
 B(c,0,-.229,0,16.052,.54,11.486,wood)
 for(let j=0;j<32;j++)B(c,(j-15.5)*.5,.056,0,.494,.052,11.495,pick([0xd69363,0xe0a574,0xdda076,0xe6aa7a]))
 B(c,0,2.678,-5.591,16.058,5.435,.28,cream)
 for(let j=-2;j<=2;j++){
   const a=c.at(j*3.107,0,-5.414)
   B(a,0,2.917,0,2.748,3.881,.116,fir)
   B(a,0,2.927,.063,2.557,3.701,.056,windowMat)
   for(let k=-1;k<=1;k++){
     B(a,k*.658,2.953,.111,.053,3.701,.058,cream)
     B(a,0,2.953+k*.914,.116,2.556,.057,.064,cream)
   }
   B(a,0,1.033,.179,2.967,.152,.531,wood)
   B(a,0,4.862,.222,2.92,.181,.382,maple)
   B(a,0,4.632,.26,2.727,.383,.116,j%2?pine:orange)
   const d=c.at(j*3.107,0,-4.574)
   B(d,0,.596,0,3.092,1.069,1.062,fir)
   slab(d,0,1.127,0,3.095,.138,1.127,maple)
   for(let i=-1;i<=1;i++){
     B(d,i,.624,.545,.966,.911,.045,pine)
     P(d,i,.787,.593,.055,.086,brass,{rx:pi/2})
   }
   if(j%2)poster(d.at(-.248,1.785,.079,-.081),j+1,1.563)
   else pot(d,.543,1.211,0,1.246)
   brushes(d,-1.184,1.201,.244)
   for(let k=0;k<4;k++)B(d,.996,1.23+k*.086,.103,.553,.076,.467,colors[k],{ry:k*.092})
 }
 B(c,0,.088,.286,5.105,.014,5.134,rose)
 for(let k=0;k<3;k++)B(c,0,.098+k*.005,.286,4.911-k*.176,.007,4.952-k*.177,[lemon,cream,fir][k])
 for(const s of sides){
   for(let k=-5;k<=5;k++){
     for(const [x,z] of [[s*2.013,k*.337],[k*.337,s*2.019]])
       B(c,x,.116,z+.286,.196,.013,.196,k%2?cream:orange,{ry:diag})
   }
   const a=c.at(s*7.936,0,0,-s*pi/2)
   B(a,0,1.936,0,11.377,3.812,.224,cream)
   B(a,0,.605,.114,11.394,1.181,.15,pine)
   B(a,0,3.851,0,11.463,.156,.291,wood)
   for(let j=-1;j<=1;j++){
     poster(a.at(j*3.231,2.446,.179),(j+s+3)%3,2.556)
     B(a,j*3.231,.714,.876,2.642,1.238,.836,wood)
     for(let k=-5;k<=5;k++)B(a,j*3.231+k*.227,.702,1.314,.177,1.091,.241,k%2?cream:colors[(k+5)%5])
     pot(a,j*3.231+.751,1.343,.753,1.224)
     brushes(a,j*3.231-.52,1.343,1.087)
   }
   artTable(c.at(s*4.385,.086,-.745),s)
   easel(c.at(s*4.815,.088,3.67,-s*.481),prints[s+1],1.839)
   pot(c,s*3.522,.083,3.982,1.443)
   pot(c,s*1.721,.109,-.584,.993)
   for(let j=0;j<2;j++){
     const b=c.at(s*4.497,0,-2.301+j*4.574)
     P(b,0,4.659,0,.031,1.502,iron)
     b.cyl(.137,.562,.376,j?orange:fir,0,3.91,0)
     b.blob(.237,cream,0,3.731,0,{sy:.616})
   }
 }
 bunting(c.at(0,0,-4.847),15.863,4.487)
 easel(c.at(0,.118,-.86),original,2.232)
 slab(c,0,.097,5.205,2.882,.049,.836,pine,.02)
 for(let s of sides)B(c,.177*s,.128,5.194,.483,.02,.071,cream,{ry:s*.568})
}

