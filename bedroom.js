import * as T from 'three'
import {mat} from 'kit'
import {pi,glow,pick,plant,trailing} from 'studio'
import {block as B,pole as P,slab,iron,brass,sides} from 'stone'
import {gold,light,lights,halo,pool,oak,walnut,linen,toast,couch} from 'residences'
import {pot,cup} from 'market'
import {original,prints} from 'prints'
const green=0x266d67,indigo=0x304659,sun=0xe99748,milk=0xffefcd,blue=0x579497,rose=0xb45749
const spines=[rose,green,indigo,sun,linen,blue]
export const suiteBlocks=[[-3.473,-1.809,3.093,4.451],[-1.155,-3.364,1.188,1.172],[-5.828,-3.367,1.177,1.177],
 [3.464,-3.762,4.358,1.623],[3.683,-2.304,1.076,1.112],[6.878,.076,1.343,9.982],
 [-6.85,.334,1.365,9.817],[3.968,3.625,3.444,1.39],[3.796,1.778,1.493,1.462],[-4.682,3.271,2.75,1.421],[-.36,-4.854,14.367,.973]]
export const suiteSites=[{kind:'rest',title:'Take a nap',x:-3.383,z:1.046,object:suiteBlocks[0],high:1.461,shot:7},
 {kind:'exit',title:'Exit dorm',x:0,z:5.063,high:.31}]
function books(c,n){
 for(let j=0;j<n;j++){
   const h=.408+.107*Math.sin(j*423)
   B(c,j*.156,h/2,0,.145,h,.371,spines[j%6])
   B(c,j*.156,h*.756,.19,.132,.033,.023,brass)
 }
}
function lamp(c){
 P(c,0,.041,0,.215,.075,oak)
 P(c,0,.376,0,.042,.68,brass)
 c.cyl(.233,.385,.461,light,0,.741,0,{n:14})
 halo(c,0,.757,0,1.66)
 pool(c,0,.01,0,1.84)
}
function bed(c){
 slab(c,0,.471,-.139,3.047,.584,4.271,oak,.072)
 slab(c,0,1.181,-2.271,3.12,1.871,.223,walnut)
 for(let j=-5;j<=5;j++)slab(c,j*.268,1.443,-2.138,.246,1.221,.157,toast)
 slab(c,0,.812,-.139,3.01,.477,4.253,milk,.166)
 slab(c,0,1.014,.425,3.132,.395,3.234,green,.166)
 for(let s of sides){
   slab(c,.679*s,1.179,-1.632,1.277,.379,.822,linen,.189)
   const a=c.at(s*2.346,0,-1.562)
   slab(a,0,.569,0,1.124,1.026,1.046,toast,.061)
   for(let k of sides){
     B(a,0,.598+.233*k,.532,.972,.41,.079,oak)
     P(a,0,.598+.233*k,.602,.069,.074,brass,{rx:pi/2})
   }
   if(s===1){
     lamp(a.at(0,1.098,-.106))
     B(a,-.302,1.117,.332,.226,.065,.319,indigo,{ry:-.291})
   }else pot(a,0,1.091,0,1.414)
 }
 slab(c,0,1.203,-.938,3.088,.197,.579,blue,.095)
 slab(c,0,1.207,1.324,3.191,.118,1.053,sun,.056)
 for(let s of sides)B(c,0,1.271,1.313+.342*s,3.093,.013,.074,linen)
 for(let j=-5;j<=5;j++)B(c,j*.271,1.272,1.313,.147,.013,.147,rose,{ry:pi/4})
}
function desk(c){
 for(let s of sides)for(let k of sides)B(c,1.851*s,.628,k*.567,.124,1.241,.119,oak)
 slab(c,0,1.256,0,4.291,.154,1.513,toast)
 books(c.at(-1.92,1.341,-.217),5)
 cup(c,1.061,1.342,.257,1.5)
 lamp(c.at(1.621,1.342,-.139))
 const a=c.at(.244,1.358,.081,-.202)
 B(a,0,.015,0,1.351,.068,.889,iron)
 B(a,0,.064,0,1.19,.032,.482,indigo)
 B(a,0,.524,-.488,1.346,.943,.091,iron,{rx:-.172})
 a.add(new T.PlaneGeometry(1.227,.802),prints[2],0,.522,-.426,{rx:-.172})
 const chair=c.at(.269,0,1.477,.234)
 for(let s of sides)for(let k of sides)P(chair,.366*s,.362,.347*k,.05,.721,walnut)
 slab(chair,0,.757,0,.928,.19,.91,green)
 slab(chair,0,1.226,.416,.934,.851,.134,green)
}
function picture(c,n,w){
 B(c,0,0,0,w+.263,w*.666+.26,.077,walnut)
 B(c,0,0,.047,w+.168,w*.666+.167,.029,milk)
 c.add(new T.PlaneGeometry(w,w*2/3),n===-1?original:prints[n],0,0,.066)
}
function archWindow(c){
 B(c,0,2.973,0,4.74,3.456,.251,walnut)
 B(c,0,2.973,.146,4.469,3.267,.089,glow(0x293961,.392))
 P(c,.581,3.68,.202,.443,.027,light,{rx:pi/2})
 for(let j=0;j<49;j++)c.blob(.012+j%4*.004,light,2.134*Math.sin(j*3.344),2.35+.8*Math.cos(42*j)+.026*j,.211)
 for(let j=-1;j<=1;j++)B(c,j*1.081,2.986,.238,.076,3.269,.056,linen)
 B(c,0,3.039,.245,4.426,.074,.06,linen)
 B(c,0,1.293,.156,4.976,.187,.562,toast)
 for(let s of sides)for(let j=0;j<4;j++)P(c,s*(2.09+.164*j),2.96,.299,.134,3.637,j%2?green:blue)
}
export function bedroom(c,root){
 B(c,0,-.239,0,16.06,.531,11.462,walnut)
 for(let j=0;j<32;j++)B(c,(j-15.5)*.5,.05,0,.496,.065,11.394,pick([0xae7248,0xca8555,0xbc7348,0xbd7c50]))
 B(c,0,2.74,-5.607,16.043,5.431,.25,0xf0cba1)
 B(c,0,.799,-5.433,16,1.548,.165,green)
 B(c,0,1.608,-5.322,16,.123,.129,oak)
 archWindow(c.at(-3.473,0,-5.291))
 picture(c.at(2.043,3.291,-5.354),-1,2.277)
 picture(c.at(4.97,3.291,-5.354),1,2.277)
 lights(c.at(0,0,-4.911),15.872,5.195,.883,34)
 for(let s of sides){
   const a=c.at(7.871*s,0,0,-s*pi/2)
   B(a,0,1.957,0,11.353,3.956,.211,0xf0cba1)
   B(a,0,3.979,0,11.368,.124,.246,oak)
   for(let j=-1;j<=1;j++){
     const b=a.at(j*3.322,0,.618)
     B(b,0,.982,0,3.19,1.822,1.06,oak)
     for(let k=0;k<2;k++){
       books(b.at(-1.432,.379+.751*k,.55),k===1?10:17)
       B(b,0,.296+k*.751,.505,3.139,.159,.391,toast)
     }
     pot(b,1,1.914,.22,1.38)
     if(j!==1)trailing(b,-.993,1.914,.765,1.568)
     picture(b.at(0,2.997,-.444),(j+3+s)%3,1.945)
   }
 }
 const rug=c.at(-.294,.092,1.161)
 for(let j=0;j<4;j++)B(rug,0,j*.005,0,6.565-.334*j,.012,4.381-.333*j,[rose,linen,rose,indigo][j])
 for(let k of sides)for(let j=-4;j<=4;j++)B(rug,j*.537,.027,k*1.22,.282,.015,.282,j%2?linen:sun,{ry:pi/4})
 bed(c.at(-3.473,0,-1.809))
 desk(c.at(3.464,0,-3.762))
 couch(c.at(3.968,.093,3.625,pi,1.97),1.72,0xc47b48)
 couch(c.at(-4.682,.092,3.271,pi,1.766),1.58,0x70a49d)
 P(c,3.796,.457,1.778,.211,.741,oak)
 P(c,3.796,.821,1.778,.751,.114,toast)
 cup(c,3.889,.889,1.644,1.71)
 for(let k=0;k<3;k++)B(c,3.422,.92+.088*k,1.967,.419,.079,.564,spines[k],{ry:.189*k})
 for(const x of [-1.248,5.167]){
   const glowLamp=new T.PointLight(0xffb057,10.52,6.836,1.723)
   glowLamp.position.set(x,2.374,-3.224)
   root.add(glowLamp)
 }
 slab(c,0,.107,5.006,2.376,.052,.993,green)
 for(let s of sides)B(c,.178*s,.136,5.084,.458,.031,.076,linen,{ry:s*.557})
}
