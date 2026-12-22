import * as T from 'three'
import {mat} from 'kit'
import {random as R, tau, pick} from 'studio'
export const rand=(a,b)=>a+(b-a)*R(), sine=Math.sin, cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t
export const dark=0x3b3230
export function mesh(p,indices,colors=null){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  if(indices)g.setIndex(indices)
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}
// Low-frequency paint laid across the seams, in model space.
export const noise=`
float hash21(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float valueN(vec2 p){
 vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
}
float fleck(vec2 p){return .56*valueN(p)+.29*valueN(2.34*p+3.)+.15*valueN(5.78*p+9.);}
`
export function finish(base,code,opts={}){
 const m=mat(base,opts)
 m.customProgramCacheKey=()=>code
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec4 spot=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       spot=instanceMatrix*spot;
     #endif
     site=(modelMatrix*spot).xyz;
     #include <project_vertex>`)
   s.fragmentShader='varying vec3 site;\n'+noise+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 plane=site.xz+site.y*vec2(.63,-.87);
     `+code)
 }
 return m
}
// Angles increase around +Y from +Z. Duplicate corners to keep the bevel planes crisp.
export function ring(n,offset,jitter=.08){
 return Array.from({length:n},(_,i)=>{
   const a=i*tau/n+offset+rand(-1,1)*jitter,r=rand(1-jitter,1+jitter)
   return [sine(a)*r,cos(a)*r]
 })
}
export function loft(outline,rings,cap=true){
 let p=[],len=outline.length
 const pt=(r,i)=>[outline[i][0]*r[0]+(r[2]||0),r[1],outline[i][1]*(r[4]??r[0])+(r[3]||0)]
 for(let i=0;i<len;i++){
   const j=(i+1)%len
   for(let k=1;k<rings.length;k++){
     const a=pt(rings[k-1],i),b=pt(rings[k-1],j),c=pt(rings[k],j),d=pt(rings[k],i)
     p.push(...a,...b,...c,...a,...c,...d)
   }
   if(!cap)continue
   const top=rings.at(-1),bt=rings[0]
   p.push(top[2]||0,top[1],top[3]||0,...pt(top,i),...pt(top,j))
   p.push(bt[2]||0,bt[1],bt[3]||0,...pt(bt,j),...pt(bt,i))
 }
 return mesh(p)
}
export const leafM=mat(0xffffff,{vertexColors:true,side:T.DoubleSide})
export class Scatter{
 constructor(){this.p=[];this.col=[];this.i=[]}
 pt(x,y,z,c,f){
   this.p.push(x,y,z);this.col.push(c.r*f,c.g*f,c.b*f);return this.p.length/3-1
 }
 blade(x,y,z,a,l,h,w,clr,fold=.26,base=.56){
   const c=clr?.isColor?clr:new T.Color(clr),dx=sine(a),dz=cos(a),X=x+dx*l*.38,Z=z+dz*l*.38
   let i=this.pt(x-dz*w*.25,y,z+dx*w*.25,c,base)
   this.pt(X-dz*w,y+h*.59+l*fold,Z+dx*w,c,.92)
   this.pt(x+l*dx,y+h,z+l*dz,c,1.27)
   this.pt(X+dz*w,y+h*.59+l*fold,Z-dx*w,c,.86)
   this.pt(X,y+h*.66+l*fold+w*.41,Z,c,1.06)
   this.i.push(i,i+1,i+4,i+1,i+2,i+4,i+2,i+3,i+4,i+3,i,i+4)
 }
 flush(c,m=leafM){if(this.p.length)c.add(mesh(this.p,this.i,this.col),m)}
}
export const grass=[0x759632,0x95ad35,0xb2bf44,0x94b838,0xc3cf4b]
export function tufts(b,x,y,z,size=1,amt=8){
 for(let n=0;n<amt;n++){
   const a=R()*tau
   b.blade(x+rand(-.11,.11)*size,y,z+rand(-.11,.11)*size,a,rand(.05,.23)*size,rand(.11,.31)*size,.034*size,pick(grass))
 }
}
export function fern(b,x,y,z,size,young=false){
 let col=young?[0x97bd2e,0xabc942,0x90ab31]:[0x497530,0x608e37,0x719f38,0x99b93e]
 for(let i=0;i<14;i++){
  const a=i*2.4+rand(-.28,.28),l=rand(.58,1.15)*size,f=i/15
  const w=l*rand(.093,.17)
  b.blade(x,y,z,a,l*(.37+.58*f),l*(.89-.77*f),w,pick(col),.51,.35)
 }
}
export function beam(c,a,b,w,h,color,r=.017){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
 const diff=v.sub(u),angles=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.clone().normalize()))
 c.box(w,diff.length(),h,color,...mid.toArray(),{rx:angles.x,ry:angles.y,rz:angles.z,r})
}

