import {pi,random,pick} from 'studio'
import {block as B,pole as P,slab,sides,iron} from 'stone'
import {person} from 'quad'
import {desk,sign,display,monitor,navy,stone,pearl,steel,slate,blue,gold,aqua,windowMat,coral,wood} from 'forum'
import {pot} from 'market'
export const workbench={title:'Build demo',kind:'wire',x:0,z:1.166,object:[0,-.659,3.29,1.63],high:1.62}
export const floorBlocks=[
  workbench.object,[0,-4.22,15.87,2.838],
  ...sides.flatMap(s=>[[s*7.176,0,.699,10.83],...[ -1.649,.632,2.913 ].map(z=>[s*4.529,z,3.922,1.447]),[s*4.533,5.206,6.441,.483],[s*1.673,4.736,.581,.602]])
]
export function workshop(c){
 slab(c,0,-.565,0,15.812,1.021,11.34,navy,.121)
 B(c,0,-.376,0,15.891,.084,11.441,aqua)
 B(c,0,-.02,0,15.877,.122,11.37,slate)
 for(let j=-9;j<=9;j++)for(let k=-6;k<=6;k++){
   B(c,j*.824,.059,k*.862,.812,.028,.851,pick([0xced7d6,0xced7d6,0xd9dedb,0xc8d2d6]))
 }
 B(c,0,1.859,-5.49,15.772,3.741,.277,stone)
 B(c,0,3.817,-5.49,15.926,.196,.515,pearl)
 B(c,0,.297,-4.253,15.124,.459,2.587,wood)
 B(c,0,.317,-2.918,5.747,.257,.339,navy)
 B(c,0,.148,-2.753,5.843,.15,.386,steel)
 B(c,0,2.163,-5.278,6.402,3.313,.212,navy)
 display(c.at(0,1.927,-5.063),4.482,1.747)
 sign(c,'HACKATHON HALL',0,3.376,-5.088,5.993,.633,navy,false)
 for(let k of sides){
   display(c.at(5.231*k,2.173,-4.531,-k*.271),2.56,1.633)
   B(c,k*2.714,1.941,-5.113,.093,2.147,.096,aqua)
   B(c,k*2.401,.671,-3.99,.649,.568,.562,navy)
   person(c.at(0,.514,0),k*1.087,-3.864,1.871)
   for(let j=0;j<3;j++){
     for(let m of sides)desk(c.at(k*4.543+m*.948,.084,-1.797+j*2.281,0,.902),2.019)
   }
   B(c,k*7.53,.343,.01,.321,.62,11.211,stone)
   B(c,k*7.53,.671,.01,.484,.128,11.211,pearl)
   for(let j=0;j<=4;j++){
     const z=-5.396+j*1.934,h=3.618-j*.463
     B(c,k*7.53,h/2,z,.154,h,.153,pearl)
     if(j<4)B(c,k*7.53,h/2-.245,z+.976,.078,h-.554,1.918,windowMat)
   }
   c.rod([k*7.53,3.715,-5.396],[k*7.53,1.753,2.314],.087,pearl)
   B(c,k*4.531,.326,5.312,6.535,.593,.321,stone)
   B(c,k*4.531,.646,5.312,6.617,.125,.477,pearl)
   B(c,k*4.531,.448,5.499,6.512,.099,.038,blue)
   pot(c,k*1.641,.094,4.725,1.323)
   pot(c,k*6.438,.554,-3.977,1.651)
   B(c,k*1.199,.105,3.28,.058,.032,4.552,aqua)
 }
 B(c,0,.082,3.26,2.293,.038,4.679,navy)
 for(let j=0;j<3;j++)for(let k of sides)B(c,k*.121,.123,4.381+j*.274,.308,.025,.061,aqua,{ry:k*.546})
 B(c,0,.394,-.721,3.093,.741,1.302,blue)
 B(c,0,.446,-.038,2.926,.456,.081,navy)
 sign(c,'TEAM 01',0,.471,.027,1.456,.362,navy,false)
 slab(c,0,.791,-.717,3.336,.174,1.513,pearl,.071)
 for(let k of sides){
   monitor(c,k*.652,.889,-.846,.948)
   P(c,k*1.386,1.009,-.291,.078,.22,coral)
   P(c,k*1.386,1.129,-.291,.085,.04,pearl)
   for(let j=0;j<4;j++)B(c,k*(.894+j*.074),.455,.006,.039,.067+.036*j,.026,aqua)
 }
}
