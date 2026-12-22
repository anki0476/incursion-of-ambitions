import * as T from 'three'
import {mat,group,live} from 'kit'
import {pi,tau,random,pick,letters,glow,plant,flower} from 'studio'
import {block as B,pole as P,slab,face,roof,sides,light,sandstone,shade,brass,oak,iron,pane,lamp} from 'stone'
export const cream=0xfff1cf,apricot=0xf89c45,moss=0x69a672,terracotta=0xe76d48,maroon=0x673932,wood=0xb67542,espresso=0x533738,ink=0x313c44,ivory=0xfff7da,gold=0xffbf46
export const windowGlass=mat(0x467483,{metalness:.15,roughness:.28,emissive:0xffb263,emissiveIntensity:.068})
const hot=glow(0xffae42,1.13)
export function awning(c,x,y,z,w,col,n=11,d=.483){
 const step=w/n
 for(let j=0;j<n;j++){
   const m=j%2?cream:col,u=x-w/2+(j+.5)*step
   B(c,u,y,z+d*.5,step+.002,.048,d*1.196,m,{rx:.565})
   B(c,u,y-d*.32-.036,z+d*.985,step+.004,.099,.051,m)
   P(c,u,y-d*.32-.08,z+d*.985,step*.492,.051,m,{rx:pi/2,sy:.052})
 }
 for(let s of sides)c.rod([x+s*(w/2-.06),y-d*.51,z],[x+s*(w/2-.06),y-d*.319,z+d],.021,wood)
}
export function pot(c,x,y,z,s=1){
 const a=c.at(x,y,z,0,s)
 a.cyl(.199,.146,.299,0xb35b37,0,.153,0,{n:9})
 P(a,0,.291,0,.221,.073,0xe18b4b)
 a.blob(.243,0x479443,0,.454,0,{sy:1.165})
 for(let j=0;j<5;j++)flower(a,.161*Math.cos(j*2.4),.598,.166*Math.sin(j*2.4),.066,j)
}
export function chair(c,x,z,ry){
 const a=c.at(x,0,z,ry)
 P(a,0,.282,0,.187,.068,wood)
 for(let s of sides){
   for(let k of sides)a.rod([s*.121,.294,k*.112],[s*.139,.01,k*.14],.019,ink)
   P(a,s*.121,.393,-.126,.017,.237,ink)
 }
 B(a,0,.486,-.147,.334,.128,.053,wood)
}
export function cup(c,x,y,z,s=1){
 const a=c.at(x,y,z,0,s)
 P(a,0,.023,0,.198,.039,ivory)
 a.cyl(.125,.087,.144,ivory,0,.112,0,{n:24})
 a.cyl(.113,.113,.009,espresso,0,.187,0,{n:24})
 a.torus(.054,.014,ivory,.121,.119,0,{n:16})
}
export function table(c,x,z,umbrella=null,count=3,y=0,s=1){
 const b=c.at(x,y,z,random()*.7,s)
 P(b,0,.269,0,.039,.523,ink)
 P(b,0,.05,0,.168,.049,ink)
 b.cyl(.407,.392,.072,wood,0,.551,0,{n:20})
 for(let j=0;j<count;j++){
   const a=tau*j/count
   chair(b,.604*Math.sin(a),.604*Math.cos(a),a+pi)
 }
 cup(b,-.151,.591,.19,.4)
 P(b,.153,.596,-.119,.109,.02,ivory)
 b.blob(.077,apricot,.156,.646,-.117,{sy:.64})
 if(umbrella){
   P(b,0,1.062,0,.022,1.93,maroon)
   for(let j=0;j<12;j++){
     const a=j*tau/12,m=j%2?ivory:umbrella
     b.add(new T.ConeGeometry(.837,.331,2,1,true,a,tau/12),m,0,1.814,0)
     b.add(new T.CylinderGeometry(.84,.84,.066,2,1,true,a,tau/12),m,0,1.625,0)
   }
   b.blob(.053,brass,0,2,0)
 }
}
export function rail(c,x,z,w,ry=0,y=0){
 const a=c.at(x,y,z,ry)
 B(a,0,.526,0,w,.049,.051,espresso)
 B(a,0,.124,0,w,.037,.03,ink)
 const n=Math.ceil(w/.124)
 for(let j=0;j<=n;j++)P(a,w*(j/n-.5),.267,0,j%6?.013:.032,.525,ink)
}
function vent(c,x,y,z){
 B(c,x,y+.116,z,.766,.232,.642,0xbabab1)
 P(c,x,y+.234,z,.24,.012,ink)
 for(let j=-2;j<=2;j++)B(c,x+j*.076,y+.244,z,.021,.013,.323,shade)
 for(let j=0;j<4;j++)B(c,x,y+.071+j*.037,z+.325,.543,.019,.015,iron)
}
export function inset(c,w,h,x,y,z,m=pane){
 B(c,x,y,z,w+.19,h+.157,.096,espresso)
 B(c,x,y,z+.057,w,h,.038,m)
 B(c,x,y-h/2-.071,z+.141,w+.254,.112,.378,wood)
 for(const a of sides)B(c,x+w*.477*a,y,z+.092,.04,h,.041,wood)
}
function terrace(c,w,d,y){
 B(c,0,y,0,w,.181,d,shade)
 B(c,0,y+.101,0,w+.111,.102,d+.132,light)
 B(c,0,y+.167,0,w-.322,.091,d-.311,0x817e76)
}
export function vendor(c,color,wide=1.698){
 B(c,0,.86,0,wide,1.721,1.247,color)
 B(c,0,.124,0,wide+.087,.197,1.275,maroon)
 inset(c,wide-.284,.86,0,1.083,.646,espresso)
 B(c,0,.647,.78,wide-.086,.098,.533,wood)
 B(c,0,1.726,0,wide+.081,.099,1.345,cream)
 roof(c,wide+.127,1.425,1.81,.436,color,1)
 awning(c,0,1.447,.692,wide-.105,color,9,.382)
 for(const s of sides)B(c,s*(wide/2-.067),.817,.633,.097,1.621,.115,wood)
 for(let j=0;j<6;j++){
   c.blob(.065,pick([0xdd4327,0xff9731,0xc9cb37,0xf3c360]),(j-2.5)*.128,.758,.839)
 }
 B(c,0,1.769,.714,wide*.744,.311,.084,maroon)
 B(c,0,1.769,.765,wide*.693,.226,.029,cream)
 for(let j=-1;j<2;j++)P(c,j*.224,1.763,.799,.061,.035,color,{rx:pi/2})
}
function panel(c,w,d,y){
 const pitch=.525,h=Math.tan(pitch)*w/2
 for(const s of sides){
   const len=(w/2)/Math.cos(pitch)
   B(c,s*w/4,y+h/2,0,len,.048,d,windowGlass,{rz:-s*pitch})
   B(c,s*w/2,y,0,.085,.1,d,ink)
   for(let j=0;j<=8;j++){
     const z=d*(j/8-.5)
     c.rod([s*w/2,y+.056,z],[0,y+h+.059,z],.041,ink)
   }
   B(c,s*w/4,y+h*.5+.041,0,.056,.076,d,ink)
   const a=c.at(0,y,s*d/2,s<0?pi:0)
   face(a,[[-w/2,0],[w/2,0],[0,h]],.044,windowGlass)
   B(a,0,h/2,.064,.081,h,.039,ink)
 }
 B(c,0,y+h+.06,0,.095,.096,d+.123,ink)
}
function counter(c,w,col){
 inset(c,w-.39,1.069,0,1.196,0,espresso)
 B(c,0,.365,.052,w-.281,.673,.24,wood)
 for(let j=-4;j<=4;j++)B(c,j*(w-.432)/9,.358,.184,.032,.6,.037,shade)
 awning(c,0,1.712,.111,w-.244,col,13,.434)
 for(let j=0;j<5;j++)P(c,(j-2)*.222,.721,.218,.094,.064,pick([cream,moss,gold,terracotta]))
}
export function hallModel(c){
 // The graphite ridge spans the long side aisles. The portico faces the fountain.
 const h=4.15
 B(c,0,h/2,0,4.36,h,6.27,sandstone)
 B(c,0,.269,0,4.481,.535,6.481,shade)
 B(c,0,h-.154,0,4.64,.326,6.549,light)
 const b=c.at(0,0,3.147)
 B(b,0,1.839,.04,3.493,2.601,.157,shade)
 B(b,0,1.744,.123,1.754,2.366,.056,espresso)
 for(let s of sides){
   B(b,s*.404,1.674,.168,.779,2.152,.099,oak)
   B(b,s*.404,1.889,.224,.637,1.219,.049,pane)
   B(b,s*.089,1.505,.253,.042,.352,.054,brass)
   B(b,s*1.257,1.948,.172,.302,.874,.026,espresso)
   B(b,s*1.257,1.947,.19,.19,.762,.022,light)
 }
 B(b,0,.298,.423,4.468,.597,1.092,sandstone)
 for(let j=0;j<8;j++){
   const d=.599-.072*j
   B(b,0,d/2,1.01+.148*j,4.311,d,.174,0xdbc4a4)
 }
 for(const s of sides){
   for(let j=0;j<4;j++)P(b,s*.093,.832-.146*j,1.061+j*.314,.02,.544,iron)
   b.rod([s*.093,1.131,.97],[s*.093,.57,2.189],.033,ink)
   B(b,s*2.001,.415,1.524,.419,.834,1.27,sandstone)
   B(b,s*2.001,.843,1.524,.509,.089,1.337,light)
   pot(b,s*2,.882,1.817,.881)
   for(let x of [1.155,1.815]){
     const u=x*s
     B(b,u,.679,.711,.441,.179,.461,shade)
     b.cyl(.149,.181,2.569,light,u,2.041,.711,{n:20})
     for(let k of [.799,.875,3.211,3.291])P(b,u,k,.711,.217,.079,light)
     B(b,u,3.373,.711,.452,.128,.443,sandstone)
   }
 }
 B(b,0,3.817,.536,4.604,.776,1.147,light)
 B(b,0,3.448,.539,4.698,.094,1.234,sandstone)
 B(b,0,4.195,.568,4.808,.141,1.266,light)
 letters(b,'FOOD COURT',0,3.824,1.121,3.622,espresso,.437,.044)
 face(b,[[-2.358,4.24],[2.358,4.24],[0,5.482]],.493,sandstone,.718)
 face(b,[[-1.955,4.334],[1.955,4.334],[0,5.343]],.063,light,1.221)
 panel(c.at(0,0,-.059),4.388,6.698,h+.07)
 for(const s of sides){
   B(c,s*2.239,4.286,.444,.327,.164,7.967,light,{rz:-s*.494})
   B(c,s*1.196,4.909,3.873,2.756,.164,1.078,light,{rz:-s*.494})
   B(c,s*1.196,4.909,-3.473,2.756,.164,.375,light,{rz:-s*.494})
   B(c,s*1.196,4.863,4.393,2.761,.189,.218,light,{rz:-s*.494})
 }
 for(const s of sides){
   const a=c.at(s*4.958,0,0)
   B(a,0,1.038,-.365,5.486,2.078,4.89,0xd4b590)
   for(let j=-1;j<=1;j++)inset(a,1.391,1.691,j*1.737,1.027,2.083)
   B(a,0,2.197,0,5.782,.26,6.283,sandstone)
   B(a,0,2.37,0,5.919,.126,6.377,light)
   B(a,0,2.467,0,5.729,.079,6.151,wood)
   const upper=a.at(-s*.559,2.508,-.698)
   B(upper,0,.884,0,3.99,1.764,3.787,sandstone)
   counter(upper.at(0,0,1.886),3.661,s>0?moss:apricot)
   counter(upper.at(s*1.99,0,0,s*pi/2),3.458,s>0?moss:apricot)
   terrace(upper,4.298,4.007,1.831)
   for(let x of sides)for(let z of sides)vent(upper,x*.975,2.034,z*.929)
   rail(a,0,3.121,5.781,0,2.499)
   rail(a,s*2.854,0,6.252,pi/2,2.499)
   rail(a,0,-3.102,5.788,0,2.499)
   for(let j=0;j<3;j++)table(a,1.58*j-1.534,2.286,null,3,2.502,.784)
   table(a,s*2.173,.027,null,3,2.502,.714)
   for(const z of [-2.88,2.674])pot(a,s*2.424,2.493,z,.682)
   const edge=a.at(s*2.595,0,0,s*pi/2)
   for(let j=-1;j<=1;j++)inset(edge,1.452,1.359,1.952*j,1.006,.157,windowGlass)
   for(let j=0;j<=3;j++){
      const x=j*1.952-2.926
      B(edge,x,1.07,0,.319,2.165,.432,sandstone)
      B(edge,x,.138,0,.431,.276,.483,shade)
      if(j===3)continue
      const pts=[[x,2.208],[x+1.952,2.208],[x+1.952,1.388]]
      for(let n=0;n<=16;n++)pts.push([x+.976+.854*Math.cos(n*pi/16),1.373+.621*Math.sin(n*pi/16)])
      face(edge,pts,.336,sandstone,-.164)
   }
   B(a,0,2.017,3.737,5.808,.082,1.814,windowGlass,{rx:.267})
   for(let k=0;k<=9;k++)B(a,(k/9-.5)*5.777,2.044,3.737,.057,.091,1.861,ink,{rx:.267})
   B(a,0,1.809,4.617,5.841,.106,.083,ink)
   for(let x of [-2.837,0,2.837])P(a,x,.877,4.532,.052,1.804,ink)
   for(let j=-1;j<=1;j++)table(a,j*1.696,3.486,null,3,0,.875)
 }
}
function oct(c,r,y,h,m){
 c.cyl(r,r,h,m,0,y,0,{n:8,ry:pi/8})
}
export function cafe(c){
 // Octagonal corner entrance with a wrap-around terrace.
 for(const [r,y,h,m] of [[2.992,.222,.434,maroon],[2.901,1.182,2.13,wood],[3.222,2.397,.481,espresso],[3.346,2.664,.102,cream],[3.292,2.736,.051,wood],[2.299,3.612,1.747,sandstone],[2.435,4.513,.158,light],[2.231,4.594,.057,shade]])oct(c,r,y,h,m)
 for(let j=0;j<8;j++){
   const a=c.at(0,0,0,pi*j/4)
   inset(a,1.914,1.397,0,1.081,2.669)
   if(j===0){
     B(a,0,.926,2.811,1.154,1.862,.136,espresso)
     B(a,0,1.066,2.891,.939,1.273,.052,pane)
     B(a,0,1.009,2.924,.064,1.751,.046,wood)
     for(let s of sides)pot(a,s*.742,0,3.081)
   }
   awning(a,0,1.94,2.735,2.206,apricot,13,.701)
   if(j===0||j===1||j===7)letters(a,j===1?'COFFEE':'CAFE',0,2.427,3.013,1.585,ivory,.289,.033)
   rail(a,0,3.038,2.524,0,2.769)
   inset(a,1.362,.955,0,3.569,2.119)
   awning(a,0,4.049,2.163,1.572,j%2?apricot:moss,9,.312)
   if(j%2===1){
     table(a,0,2.59,null,2,2.775,.607)
     table(a,0,3.701,null,3,0,.81)
   }
   if(j%2===0)pot(a,.821,2.78,2.67,.677)
 }
 cup(c,0,4.624,.239,4.222)
 for(let j of sides)vent(c,j*1.167,4.625,-.888)
}
export function greenhouse(c){
 B(c,0,.096,0,4.276,.189,2.588,shade)
 const glass=mat(0x83c8cc,{transparent:true,opacity:.245,depthWrite:false,roughness:.19,side:T.DoubleSide})
 for(let s of sides){
   B(c,0,.978,s*1.188,4.151,1.64,.03,glass)
   B(c,s*2.069,.986,0,.03,1.66,2.389,glass)
   B(c,0,2.181,s*.596,4.157,.037,1.458,glass,{rx:s*.577})
   for(let y of [.237,1.441,1.8])B(c,0,y,s*1.194,4.174,.071,.064,ink)
   for(let j=0;j<8;j++){
     const x=(j/7-.5)*4.116
     B(c,x,.997,s*1.194,.061,1.719,.065,ink)
     c.rod([x,1.819,s*1.192],[x,2.571,0],.036,ink)
   }
   for(let j=-1;j<=1;j++)B(c,s*2.063,1.056,.59*j,.062,2.031,.061,ink)
   B(c,s*2.063,1.821,0,.067,.074,2.398,ink)
   for(let j=0;j<5;j++)pot(c,(j-2)*.762,.192,s*.792,1.072)
 }
 B(c,0,2.588,0,4.205,.089,.092,ink)
}
export function pergola(c,solid=false){
 const w=solid?4.059:2.964,d=solid?2.732:1.976
 for(const s of sides)for(const k of sides){
   B(c,w*.5*s,1.015,d*.5*k,.131,2.051,.132,wood)
   c.rod([w*.5*s,1.449,d*.5*k],[w*.5*s-s*.474,1.994,d*.5*k],.047,oak)
 }
 for(let j of sides){
   B(c,0,1.996,j*d/2,w+.277,.146,.149,wood)
   B(c,j*w/2,1.95,0,.154,.142,d+.285,wood)
 }
 if(solid){
   roof(c,w+.4,d+.422,2.136,.792,espresso,1)
   for(const s of sides)for(let n=-6;n<=6;n++)c.rod([n*.359,2.164,s*(d+.408)/2],[n*.099,2.941,0],.018,maroon)
   B(c,0,.544,-.42,w-.142,1.071,.719,oak)
   B(c,0,1.109,-.411,w-.022,.111,.857,sandstone)
   for(let n=-2;n<=2;n++)cup(c,n*.666,1.16,-.236,.729)
 }else{
   for(let n=-4;n<=4;n++)B(c,n*.397,2.132,0,.122,.144,d+.666,wood)
   B(c,0,.499,0,2.106,.116,.606,wood)
   for(let s of sides){
     B(c,0,.275,s*.562,2.103,.102,.241,wood)
     for(let a of sides)B(c,s*.805,.233,a*.275,.183,.464,.77,oak)
   }
 }
}
