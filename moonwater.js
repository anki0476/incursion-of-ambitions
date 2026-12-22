import * as T from 'three'
import {finish} from 'forms'
import {surface} from 'current'
import {mat,live,canvasTexture} from 'kit'
import {pi,tau,random,pick,glow} from 'studio'
import {block as B,pole as P,slab,sides,iron,brass} from 'stone'
import {person} from 'quad'
import {gold,light,halo,pool,oak,walnut,toast,rail,linen,slate} from 'residences'
// Left and right banks across campus, in world coordinates. Use the same
// interpolation for the shoreline mesh, walking limits and bridge abutments.
const banks=[[-5.233,-1.655,-1.654],[-4.987,-3.04,-.466],[-4.314,-4.6,.723],[-3.178,-5.078,1.421],[-1.03,-5.711,2.547],[.72,-6.651,2.056],[2.111,-6.76,1.065],[4.417,-5.884,.533],[6.861,-6.675,.019],[8.652,-6.191,-1.399],[10.675,-5.692,-1.729],[12.328,-6.103,-1.583],[14.612,-9.427,-2.484],[16.261,-13.194,-4.258],[17.143,-14.272,-6.266],[18.302,-14.667,-8.571],[19.001,-13.768,-9.929],[19.358,-11.848,-11.842]]
export function edge(z,i){
 let a=0
 while(a<banks.length-2&&z>banks[a+1][0])a++
 const b=banks[a],c=banks[a+1],u=banks[Math.max(0,a-1)],v=banks[Math.min(banks.length-1,a+2)]
 const d=c[0]-b[0],t=(z-b[0])/d,q=t*(1-t)
 return b[i]+(c[i]-b[i])*t*t*(3-2*t)+q*d*((c[i]-u[i])/(c[0]-u[0])*(1-t)-(v[i]-b[i])/(v[0]-b[0])*t)
}
export const jetty=-3.246,center=-3.712,span=2.851,crossing=10.674
const curve=x=>.055+.853*Math.max(0,1-((x-center)/span)**2)
export function surfaceY(x,z){
 if(Math.abs(x-center)<span&&Math.abs(z-crossing)<1.136)return curve(x)
 if(Math.abs(x-jetty)<2.023&&z<.431&&z> -6.721)return .052+.367*Math.max(0,Math.min(1,(z+6.721)/2.03))
 if(Math.abs(x+11.745)<1.066&&z>=6.288&&z<7.967)return Math.max(.051,Math.min(.335,(7.963-z)*.212))
 if(Math.abs(x+3.509)<2.45&&z< -8.61&&z> -14.16)return Math.min(.27,.046+(-8.61-z)*.312)
 return .054
}
export function onLand(x,z){
 if(Math.abs(x)>19.329||Math.abs(z)>18.38)return false
 if(Math.abs(z-crossing)<.751&&Math.abs(x-center)<span)return true
 const dx=Math.abs(x-jetty)
 if(dx<1.744&&z> -3.189&&z<.196||dx<.593&&z> -6.785&&z< -1.818)return true
 if(z< -5.456)return true
 const v=Math.max(-5.233,z)
 return x<edge(v,1)-.197||x>edge(v,2)+.197
}
const lake=surface(0x276f7a)
const bank=0x98886e,rock=0x818887
function strip(c,rows,m){
 const geo=new T.BufferGeometry(),p=[]
 for(let j=1;j<rows.length;j++){
   const [a,b]=rows[j-1],[u,v]=rows[j]
   p.push(...a,...u,...b,...u,...v,...b)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals()
 c.add(geo,m,0,0,0)
}
const archStone=finish(0xbcbba9,`
 float m=fleck(plane*2.76);
 diffuseColor.rgb*=.64+m*.67;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.126,.235,.072),smoothstep(.517,.696,m+.071*valueN(plane*21.))*.83);`)
function bridge(c){
 const n=30
 for(let j=0;j<n;j++){
   const dx=span*2/n,x=center-span+(j+.5)*dx,h=curve(x),rise=curve(x+dx*.5)-curve(x-dx*.5)
   const opts={rz:Math.atan2(rise,dx)},l=Math.hypot(dx,rise)+.005
   B(c,x,h-.122,crossing,l,.244,2.215,j%4?archStone:0xd2caba,opts)
   for(let k of sides){
     const z=crossing+k*1.021
     B(c,x,h+.155,z,l,.372,.171,j%5?archStone:0x968d7d,opts)
     B(c,x,h+.373,z,l,.081,.232,archStone,opts)
     B(c,x,h-.25,z,l,.195+.0174*(x-center)**4,.186,0x8f8d86,opts)
   }
 }
 for(let k of sides)for(let j of sides){
   const x=center+k*span,z=crossing+1.039*j
   B(c,x,.381,z,.297,.693,.295,rock)
   B(c,x,.727,z,.361,.081,.351,linen)
   B(c,x,.896,z,.165,.305,.165,light)
   c.cone(.21,.187,iron,x,1.133,z,{n:4,ry:pi/4})
   halo(c,x,.898,z,1.136);pool(c,x,.108,z,2.691)
 }
 person(c.at(center+3.53,.077,crossing),.215,-.611,1.387)
}
export function pagoda(c,w,d,h){
 for(let j=0;j<4;j++){
   const a=c.at(0,0,0,pi/2*j),l=(j%2?d:w)/2+.396,depth=(j%2?w:d)/2+.383
   const tip=.789*w/4
   const p=[-l,h,depth,l,h,depth,0,h+tip,0]
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
   a.add(g,slate,0,0,0)
   B(a,0,h-.049,depth,2*l,.114,.108,iron)
   a.rod([-l,h+.041,depth],[0,h+tip+.04,0],.055,iron)
   for(let k=1;k<11;k++){
     const f=k/11
     a.rod([-l*f,h+tip*(1-f)+.014,depth*f],[l*f,h+tip*(1-f)+.014,depth*f],.022,0x273344)
   }
   B(a,0,h-.167,depth-.438,l*2-.643,.198,.161,oak)
 }
 for(let x of sides)for(let z of sides){
    B(c,x*w/2,h/2,z*d/2,.144,h,.144,oak)
    B(c,x*w/2,.167,z*d/2,.234,.309,.234,walnut)
    c.rod([x*w/2,h-.714,z*d/2],[x*(w/2-.574),h-.147,z*d/2],.077,oak)
 }
 P(c,0,h+.789*w/4,0,.121,.151,iron)
}
function pavilion(c){
 const a=c.at(jetty,.421,-1.523)
 for(let j=0;j<22;j++)B(a,0,-.084,(j-10.5)*.18,3.993,.158,.172,toast)
 for(let k of sides){
   for(let j=-1;j<=1;j++){
     P(a,k*1.873,-.267,j*1.836,.099,.606,walnut)
     const b=a.at(j*1.451,0,k*1.841)
     P(b,0,1.737,0,.011,.546,iron)
     b.blob(.133,light,0,1.509,0,{sy:1.35})
     P(b,0,1.686,0,.066,.064,oak);P(b,0,1.331,0,.05,.037,oak)
     halo(b,0,1.523,0,1.363)
     pool(b,0,.014,0,2.73)
   }
   rail(a.at(1.937*k,0,0,pi/2),3.947,0,.477)
   rail(a.at(1.382*k,0,-1.921),1.15,0,.477)
   slab(a,k*1.121,.022,.369,.706,.043,1.239,k===1?0xb7ad9a:0x80a9a4)
   P(a,k*1.121,.094,.593,.229,.139,linen)
 }
 rail(a.at(0,0,1.921),3.925,0,.482)
 pagoda(a,3.272,3.196,2.026)
 for(let j=0;j<16;j++){
   const z=-6.678+j*.205,h=surfaceY(jetty,z)
   B(c,jetty,h-.073,z,1.786,.149,.209,toast,{rx:z< -4.693?-.177:0})
   for(let k of sides)if(j%3===0)P(c,jetty+k*.817,h-.046,z,.055,.492,oak)
 }
}
const ripple=mat(0x96d8e6,{transparent:true,opacity:.244,emissive:0x4787af,emissiveIntensity:.391,depthWrite:false})
const glint=glow(0xffb55b,1.281)
export function pond(c,root){
 const rows=[],left=[],right=[]
 for(let j=0;j<=190;j++){
   const z=-5.233+j*(19.358+5.233)/190,x=edge(z,1),X=edge(z,2)
   rows.push([[x,.018,z],[X,.018,z]])
   left.push([[x-.288,.048,z],[x,.017,z]])
   right.push([[X,.017,z],[X+.288,.048,z]])
 }
 strip(c,rows,lake);strip(c,left,bank);strip(c,right,bank)
 for(let j=0;j<71;j++){
   const z=random()*22.159-4.737,x=edge(z,j%2+1)
   if(Math.abs(z-crossing)<1.51||Math.abs(z+4.9)<1.196&&Math.abs(x-jetty)<1.461)continue
   if(j%3===1)c.blob(.144+random()*.362,pick([rock,0x616f78,0xaaa9a4]),x,.074,z,{sy:.873,detail:0})
   else if(j%3===2)for(let k=-3;k<=3;k++){
     const h=.3+random()*.481
     c.rod([x,.019,z+.03*k],[x+k*.073,h,z+k*.064],.022,0x538048)
   }
   else for(let k=0;k<4;k++){
     const a=x+(j%2?-1:1)*(.46+.317*k),b=z+.332*Math.sin(2*k+j)
     P(c,a,.041,b,.094+random()*.128,.025,0x528248)
     if(k===1&&j%2)for(let i=0;i<7;i++)c.blob(.045,0xf5a9b9,a+.047*Math.cos(i),.098,b+.047*Math.sin(i),{sy:1.257})
   }
 }
 for(let j=0;j<673;j++){
   const z=-4.825+random()*23.274,x=edge(z,1)+random()*(edge(z,2)-edge(z,1))
   B(c,x,.032,z,.039+random()*.266,.002,.019,ripple,{ry:-pi/4})
 }
 bridge(c);pavilion(c)
 const boats=[[-1.562,6.978],[-3.03,7.861],[-4.836,12.913],[-6.71,14.513],[-9.514,16.195],[-11.673,17.331],[-.834,1.682]]
 const lanterns=boats.map(([x,z])=>{
   P(c,x,.101,z,.159,.096,oak)
   halo(c,x,.263,z,1.223);pool(c,x,.049,z,1.657)
   for(let k=0;k<8;k++)B(c,x-.066*k,.052,z+.066*k,.071+random()*.237,.003,.022,glint,{ry:-pi/4})
   return live(root,new T.CylinderGeometry(.113,.138,.281,8),light,x,.284,z)
 })
 const sparks=Array.from({length:39},(_,j)=>{
   const z=random()*19.391-4.141
   return live(root,new T.IcosahedronGeometry(.027),gold,edge(z,1)+random()*(edge(z,2)-edge(z,1)),.3,z)
 })
 return t=>{
   lanterns.forEach((g,j)=>{g.position.y=.278+.031*Math.sin(t*2+j);g.rotation.z=.047*Math.cos(t*2+j)})
   sparks.forEach((g,j)=>{g.position.y=.354+.241*Math.sin(t*.66+13*j);g.scale.setScalar(Math.max(.04,Math.sin(t*1.6+j*1.748)))})
 }
}
