import {surface} from 'current'
import * as T from 'three'
import {mat,group,live} from 'kit'
import {random,pi,tau,pick,glow} from 'studio'
import {block as B,pole as P,sides,slab,iron} from 'stone'
import {person,tree,bench,hedge} from 'quad'
import {solar} from 'forum'
import {greenhouse} from 'market'
import {cyan,ice,pink,aqua,yellow,pane,midnight,shade,ink,porcelain,shell,rim,blue,halo,badge,aircon,dish,server,entry,labBlock,dome,globe} from 'photon'
const asphalt=0x273352,white=0xf5f1ff,gold=0xf2ad33
export const robotics=[-13.493,-11.859,6.913,2.989,pi/4]
export const quantum=[0,-18.39,5.315,3.503,0]
export const neural=[13.731,-11.801,5.721,3.322,-pi/4]
export const data=[-14.683,1.523,6.441,2.411,pi/4]
export const auto=[17.287,-1.258,3.873,2.316,-pi/4]
export const portal=[0,-13.769],roundabout=[12.867,1.487]
export const geodesics=[[-14.177,12.998,1.443,1],[-9.786,10.835,1.493,0],[14.622,13.435,1.619,2]]
export const ponds=[[7.314,13.192,2.04,1.692],[10.944,10.737,1.974,1.755]]
export const bridge=[9.119,11.965,.962]
export const power=[[-8.321,-16.781],[-7.69,-15.63],[7.692,-15.633],[8.312,-16.778],[-8.152,15.621],[-6.37,13.29]]
export const tunnels=[[8.321,15.692],[9.791,16.355],[11.514,16.322]]
export const pods=[...[-1,1].map(s=>[s*3.914,-16.895,2.241,2.821,-s*.48]),
 ...[-1,1].map(s=>[13.341+3.128*s,-10.972+3.128*s,1.859,2.383,-pi/4]),
 [-17.76,.586,1.087,1.041,pi/4],[-15.919,-1.142,1.086,1.077,pi/4]]
export const roofs=[[8.931,-10.485],[11.853,-7.642]]
function buildAt(c,[x,z,w,d,r],levels,title,m){
 const a=c.at(x,0,z,r)
 const h=labBlock(a,w,d,levels,[[1,0,3,2],[4,0,1],[3,2,6]],m)
 const w1=Math.min(4.317,w-.192)
 B(a,0,h*.5+.062,d/2+.103,w1+.099,h+.192,.315,shell)
 const face=d/2+.273
 for(const side of sides){
   B(a,side*(w1/2-.063),h/2,face,.132,h,.162,porcelain)
   B(a,side*(w1/2-.063),h*.479,face+.087,.049,h*.775,.022,m)
   if(w1>3.81){
     for(let k=0;k<3;k++){
       B(a,side*1.527,.386+k*.405,face,.588,.362,.034,pane)
       B(a,side*1.527,.383+k*.405,face+.021,.392,.021,.013,cyan)
     }
   }
 }
 if(levels>2)for(let j=-5;j<=5;j++)B(a,j*.333,1.899,face,.293,.434,.035,j%3?pane:ink)
 badge(a,title,0,h-.256,d/2+.302,w1,.598,m)
 entry(a,0,d/2+.303,1.637)
 return [a,h]
}
export function car(c,x,z,r=0,col=porcelain,y=.054){
 const a=c.at(x,y,z,r)
 slab(a,0,.257,0,.549,.356,1.099,col,.117)
 slab(a,0,.398,-.034,.507,.344,.801,midnight,.127)
 slab(a,0,.576,-.052,.486,.064,.548,col,.025)
 for(let k of sides){
   B(a,k*.244,.367,-.043,.041,.149,.068,ink)
   for(let j of sides){
     P(a,k*.267,.121,j*.331,.118,.093,midnight,{rz:pi/2})
     P(a,k*.321,.121,j*.331,.056,.018,steel,{rz:pi/2})
     B(a,j*.151,.297,k*.547,.156,.059,.041,k===1?ice:pink)
   }
 }
 halo(a,0,.019,.83,.931,1.133,ice,true)
}
const steel=0x8ca3c0
export function arm(c,x,z,s=1,r=0){
 const a=c.at(x,0,z,r,s)
 P(a,0,.118,0,.333,.197,ink)
 P(a,0,.241,0,.265,.11,porcelain)
 const pts=[[0,.252,0],[-.287,.786,0],[.153,1.329,0],[.56,1.08,0]]
 for(let j=1;j<pts.length;j++){
   a.rod(pts[j-1],pts[j],.091,porcelain)
   const [X,Y,Z]=pts[j]
   P(a,X,Y,Z,.125,.252,ink,{rx:pi/2})
   P(a,X,Y,.129,.067,.016,j===3?pink:cyan,{rx:pi/2})
 }
 for(let k of sides)a.rod([.56,1.062,0],[.558+k*.092,.841,0],.035,shade)
}
export function rover(c,x,z,r){
 const a=c.at(x,0,z,r)
 slab(a,0,.281,0,.473,.217,.646,gold)
 B(a,0,.387,.22,.376,.207,.223,ink)
 B(a,0,.414,.337,.301,.059,.02,cyan)
 for(let k of sides)for(let j of sides){
   const X=k*.249,Z=j*.259
   a.rod([X,.308,Z],[X,.171,Z-j*.139],.036,ink)
   a.rod([X,.171,Z-j*.139],[X,.045,Z+j*.055],.031,shell)
   a.blob(.052,ink,X,.043,Z+j*.055)
 }
}
function roboticsLab(c){
 const [a,h]=buildAt(c,robotics,3,'ROBOTICS & AI LABS',pink)
 solar(a,-.97,h,.063,3.635,2.113)
 for(let j=-1;j<=1;j++)aircon(a,2.352,h,j*.788)
 const yard=a.at(0,0,4.191)
 B(yard,0,.054,0,7.793,.05,4.422,0x575d76)
 for(let k of sides){
   arm(yard,k*2.446,-1.501,1.202,k>0?pi:0)
   rover(yard,k*1.525,.525,k*.61)
   B(yard,k*2.729,.091,.796,1.664,.023,.047,gold)
   for(let j=0;j<9;j++)P(yard,k*3.871,.527,-2.147+.534*j,.022,.949,steel)
   B(yard,k*3.871,.989,0,.053,.049,4.394,steel)
 }
 car(yard,-.99,-.821,pi/2,gold,.078)
 P(yard,0,.102,1.021,.769,.051,ink)
 yard.torus(.592,.023,yellow,0,.141,1.021,{rx:pi/2,n:28})
 for(let s of sides)B(yard,0,.168,1.021,.53,.028,.049,s>0?shell:white,{ry:s*pi/4})
}
function quantumLab(c){
 const [a,h]=buildAt(c,quantum,3,'QUANTUM LABS',cyan)
 for(let k of sides){
   const p=a.at(k*1.371,h,0)
   P(p,0,.418,0,.019,.862,rim);p.blob(.061,pink,0,.871,0)
   const tower=c.at(k*5.717,0,-15.344)
   for(let j=0;j<3;j++){
     const angle=j*tau/3
     tower.rod([.314*Math.cos(angle),0,.314*Math.sin(angle)],[0,2.783,0],.024,shade)
     B(tower,.154*Math.cos(angle),2.197,.156*Math.sin(angle),.063,.592,.093,rim)
   }
   tower.blob(.046,pink,0,2.827,0)
 }
 for(const [i,[x,z,w,d,r]] of pods.entries()){
   const local=c.at(x,.053,z,r)
   if(!i){
     for(let k=0;k<4;k++){
       local.torus(1.016,.194,k%2?shade:shell,0,1.165,-.937+.482*k,{n:6})
       local.torus(.813,.042,cyan,0,1.165,-.818+k*.483,{n:36})
     }
     P(local,0,1.167,0,.538,1.631,ink,{rx:pi/2})
     local.torus(.437,.061,cyan,0,1.165,.832)
   }else if(i<=3)for(let j of sides)for(let l=-1;l<=1;l++)server(local,j*.448,0,l*.828,.869)
   else server(local,0,0,0,1.274)
 }
 const p=c.at(portal[0],0,portal[1])
 for(let j=0;j<5;j++)P(p,0,.127+j*.081,0,1.214-.127*j,.119,[shade,shell,ink,cyan,pane][j])
 p.torus(.522,.027,ice,0,.522,0,{rx:pi/2})
 halo(p,0,.158,0,3.983,3.974,cyan,true)
 for(let k of sides){
   const deck=c.at(k*1.851,0,-14.961,k*pi/4)
   B(deck,0,.189,0,1.85,.343,.573,shade)
   for(let j=-2;j<=2;j++){P(deck,j*.313,.568,0,.103,.392,pane);P(deck,j*.313,.774,0,.109,.041,aqua)}
 }
}
function autonomous(c){
 const [a,h]=buildAt(c,auto,2,'AUTONOMOUS LABS',cyan)
 for(let k of sides)aircon(a,k*1.171,h,0)
 const lot=c.at(...[roundabout[0],0,roundabout[1]])
 for(const [r,y,m] of [[2.286,.047,shell],[2.221,.078,asphalt],[1.312,.096,rim],[1.252,.121,0x64a34f],[.562,.157,steel]])lot.cyl(r,r,.061,m,0,y,0,{n:48})
 for(let i=0;i<34;i++)B(lot.at(0,0,0,i*tau/34),0,.119,1.765,.16,.015,.033,porcelain)
 P(lot,0,.507,0,.169,.678,shell)
 P(lot,0,.869,0,.244,.081,cyan)
 for(let k of sides){
   car(lot.at(0,0,0,k*1.55+.436,1),0,1.772,-pi/2,porcelain,.115)
   const park=c.at(16.181+k*.856,0,4.092,-pi/4)
   car(park,0,0,0,k>0?shell:0xda78bb)
   B(park,0,.408,-.768,.269,.779,.172,ink)
   B(park,0,.56,-.671,.164,.239,.034,aqua)
 }
}
export function bridgeHeight(x,z){
 const X=x-bridge[0],Z=z-bridge[1],r=bridge[2]
 const u=X*Math.cos(r)-Z*Math.sin(r),v=X*Math.sin(r)+Z*Math.cos(r)
 if(Math.abs(u)<.643&&Math.abs(v)<2.12)return .132+.414*Math.cos(v*pi/4.236)
 return 0
}
function gardens(c){
 for(const [x,z,rx,rz] of ponds){
   const a=c.at(x,0,z)
   for(const [s,y,m] of [[1.09,.082,0xbcaaa2],[1,.114,0x159ca7],[.893,.128,0x0a8ba3]])a.cyl(rx*s,rx*s,.041,s>1?m:surface(m),0,y,0,{n:42,sz:rz/rx})
   for(let j=0;j<7;j++)a.rod([0,.159,0],[.111*Math.cos(j),.523+random()*.246,.111*Math.sin(j)],.014,ice)
   halo(a,0,.158,0,1.064,1.064,aqua,true)
 }
 const b=c.at(bridge[0],0,bridge[1],bridge[2])
 for(let j=-11;j<=11;j++){
   const z=.183*j,h=.124+.414*Math.cos(z*pi/4.236)
   const rot={rx:.307*Math.sin(z*pi/4.236)}
   B(b,0,h-.081,z,1.667,.164,.207,shell,rot)
   for(let k of sides){
     B(b,k*.791,h+.318,z,.051,.051,.21,steel,rot)
     if(j%2)P(b,k*.791,h+.143,z,.023,.336,shade)
   }
 }
 for(const [x,z] of tunnels)greenhouse(c.at(x,.044,z,-pi/4,.561))
 const bio=c.at(13.974,0,10.78,-pi/4)
 badge(bio,'BIO-RESEARCH LABS',0,1.368,0,2.996,.621,pink)
 for(let k of sides)P(bio,k*1.38,.631,0,.045,1.18,steel)
 for(const [x,z,r,m] of geodesics)dome(c.at(x,.072,z,x>0?-.491:.615),r,[porcelain,pane,violet][m])
 const laser=c.at(-9.941,0,13.918)
 P(laser,0,.142,0,.775,.163,shade)
 P(laser,0,.262,0,.573,.079,rim)
 P(laser,0,.323,0,.334,.043,pink)
 laser.rod([0,.389,0],[-1.965,.919,-1.336],.026,pink)
 laser.rod([-1.965,.919,-1.336],[-2.572,1.069,-1.552],.148,porcelain)
 P(laser,-2.321,.486,-1.381,.147,.963,steel)
 halo(laser,0,.378,0,1.796,1.725,pink,true)
 const post=c.at(-12.78,.023,10.826,pi/4)
 badge(post,'MATERIALS LABS',0,1.347,0,2.71,.594,cyan)
 for(let k of sides)P(post,k*1.271,.612,0,.042,1.157,steel)
}
const violet=mat(0x45468b,{emissive:0xaa41b3,emissiveIntensity:.389,roughness:.297})
export function satellites(c,root){
 roboticsLab(c);quantumLab(c);autonomous(c);gardens(c)
 const [n,h]=buildAt(c,neural,3,'NEURAL LABS',pink)
 for(let i=-2;i<=2;i++){aircon(n,i*.816,h,-.51);aircon(n,i*.816,h,.462)}
 const [d,H]=buildAt(c,data,2,'DATA SCIENCE LABS',cyan)
 for(let s of sides)solar(d,s*2.172,H,.011,1.779,1.579)
 dish(d,0,H,0,1.29,.437)
 for(const [x,z] of roofs){
   const local=c.at(x,0,z,-pi/4)
   for(let s of sides){car(local,s*.734,0,0,s===1?blue:porcelain);P(local,s*1.186,.656,-.35,.055,1.292,rim)}
   solar(local,0,1.062,0,2.643,1.639)
 }
 for(const [x,z] of power){
   const p=c.at(x,0,z,-pi/4)
   P(p,0,.323,0,.051,.626,steel)
   solar(p,0,.404,0,2.331,1.111)
 }
 const rings=[]
 for(let j=0;j<3;j++){
   const gate=live(root,new T.TorusGeometry(.852-j*.089,.028,8,48),j===1?ice:cyan,0,.877+.501*j,portal[1],{rx:pi/2})
   rings.push(gate)
 }
 halo(c,0,1.309,portal[1],3.433,3.752,cyan)
 return t=>rings.forEach((g,j)=>{
   g.position.y=.931+j*.491+.083*Math.sin(t*2+j)
   g.rotation.x=pi/2+.372*Math.sin(t*1.831+j)
   g.rotation.y=.165*Math.cos(t+j)
 })
}
