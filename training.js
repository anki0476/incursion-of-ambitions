import {pi,pick} from 'studio'
import {block as B,pole as P,slab,sides} from 'stone'
import {arm,rover} from 'labsite'
import {shell,porcelain,rim,shade,ink,midnight,cyan,aqua,pink,yellow,ice,pane,server,badge,globe,halo} from 'photon'
export const consoleDesk={title:'Train rover',kind:'train',x:0,z:1.139,object:[0,-.567,3.3,1.546],high:1.82}
export const trainingBlocks=[consoleDesk.object,[0,-4.214,15.764,2.5],
 ...sides.flatMap(k=>[[k*7.5,0,.445,11.28],[k*4.73,-.635,3.642,3.184],[k*5.288,3.302,2.982,1.389],[k*4.527,5.312,6.53,.378]])]
function display(c,x,y,z,w,h,col){
 const a=c.at(x,y,z)
 slab(a,0,0,0,w,h,.112,midnight)
 B(a,0,0,.055,w-.093,h-.102,.015,pane)
 for(let i=-5;i<=5;i++){
   const l=.137+Math.cos(i*3.467)**2*.451
   B(a,w*i*.068,h*(l/2-.269),.069,w*.036,h*l,.017,i>1?pink:col)
 }
 B(a,0,-h*.335,.072,w*.795,.016,.014,ice)
}
function bench(c){
 slab(c,0,.524,0,2.873,.895,1.226,shade,.096)
 B(c,0,.7,.616,2.75,.047,.026,cyan)
 slab(c,0,.985,0,3.329,.178,1.542,shell,.086)
 for(const k of sides){
   const a=c.at(k*1.079,1.074,0,-.209*k)
   B(a,0,.175,-.228,.088,.342,.088,ink)
   display(a,0,.48,-.169,.943,.597,k>0?pink:cyan)
   B(a,0,.037,.371,.741,.074,.312,ink)
   for(let j=-4;j<=4;j++)for(let i=0;i<3;i++)B(a,j*.073,.081,.29+i*.082,.062,.021,.066,i===1&&j===2?pink:rim)
 }
 P(c,0,1.132,0,.561,.112,ink)
 P(c,0,1.192,0,.499,.035,cyan)
 P(c,0,1.216,0,.457,.041,shade)
 rover(c.at(0,1.24,0),0,0,.342)
}
export function training(c,root){
 slab(c,0,-.557,0,15.997,1.074,11.514,midnight,.142)
 B(c,0,-.583,0,16.026,.077,11.552,cyan)
 B(c,0,-.023,0,15.952,.105,11.411,ink)
 for(let j=-9;j<=9;j++)for(let k=-6;k<=6;k++)B(c,j*.837,.051,k*.874,.825,.041,.862,pick([0x546483,0x596988,0x586681,0x616f91]))
 B(c,0,2.104,-5.489,15.857,4.185,.355,shell)
 B(c,0,4.219,-5.489,15.982,.195,.58,porcelain)
 B(c,0,2.196,-5.239,6.779,3.878,.174,midnight)
 badge(c,'ROVER  •  RESEARCH',0,3.702,-5.071,4.981,.534)
 for(let j=-8;j<=8;j++)B(c,j*.336,1.921,-5.14,.016,2.77,.023,pane)
 B(c,0,.212,-4.178,15.376,.342,2.364,ink)
 B(c,0,.274,-2.993,15.387,.057,.035,cyan)
 P(c,0,.457,-4.103,1.298,.145,shade)
 P(c,0,.563,-4.103,1.156,.099,cyan)
 halo(c,0,.619,-4.103,4.285,3.551,cyan,true)
 for(let k of sides){
   const accent=k<0?cyan:pink
   display(c,k*2.397,1.958,-5.04,1.471,1.677,accent)
   for(let j=0;j<3;j++)server(c,k*(4.119+j*1.194),.392,-4.402,1.133)
   for(let j=0;j<5;j++){
     const z=-4.23+j*2.123,h=3.589-j*.698
     B(c,k*7.633,h/2,z,.33,h,2.136,shade)
     B(c,k*7.633,h,z,.382,.131,2.147,porcelain)
     B(c,k*7.431,h-.171,z,.034,.078,2.104,accent)
     B(c,k*7.418,h*.412,z-.974,.068,h*.839,.091,ink)
   }
   B(c,k*4.527,.346,5.394,6.579,.565,.313,shade)
   B(c,k*4.527,.647,5.394,6.617,.134,.464,shell)
   B(c,k*4.527,.394,5.569,6.485,.049,.024,accent)
   const bay=c.at(k*4.73,.081,-.635)
   P(bay,0,.167,0,1.591,.327,ink)
   P(bay,0,.349,0,1.483,.071,accent)
   P(bay,0,.423,0,1.388,.103,rim)
   P(bay,0,.477,0,1.012,.024,shade)
   rover(bay.at(0,.509,0,.376,1.842),0,0,-.16)
   for(const s of sides)arm(bay.at(0,.479,0),1.118*s,-.328,1.188,s>0?pi:0)
   halo(bay,0,.048,0,5,5,accent,true)
   const b=c.at(k*5.288,.078,3.302)
   slab(b,0,.418,0,2.902,.829,1.245,ink,.061)
   slab(b,0,.879,0,3,.131,1.369,shell)
   for(let n=-2;n<=2;n++){
     const x=n*.533
     P(b,x,.98,0,.217,.106,shade)
     P(b,x,1.272,0,.159,.52,n===k?yellow:accent)
     P(b,x,1.594,0,.194,.123,rim)
     for(let j of sides)B(b,x+j*.156,1.279,.039,.046,.552,.06,ink)
   }
   B(c,k*1.162,.081,3.45,.055,.014,4.46,cyan)
   for(let j=0;j<4;j++)B(c,k*1.314,.081,1.414+j*1.208,.135,.019,.324,ice)
 }
 for(let j=0;j<3;j++)for(let k of sides)B(c,k*.207,.084,4.214+j*.446,.467,.02,.086,aqua,{ry:-k*.482})
 bench(c.at(0,0,-.567))
 return globe(root,0,1.949,-4.107,1.384)
}
