// Folded cedar sprays, ferns and the vertex-painted blade builder come
// from the local Mosslight valley study. Campus beds use separate palettes.
import * as T from 'three'
import {mat,canvasTexture} from 'kit'
import {pi,tau,random as R,pick,isolated} from 'studio'
import {mesh,Scatter,rand,finish,tufts,fern,ring,loft} from 'forms'
import {cedar,warmTips} from 'fir'
const time={value:0}
export function seasons(t,dusk){time.value=t;warmTips(dusk,t)}
const foliage=mat(0xffffff,{vertexColors:true,side:T.DoubleSide})
foliage.onBeforeCompile=s=>{
 s.uniforms.windTime=time
 s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 stem=vec4(transformed,1.);
   #ifdef USE_INSTANCING
     stem=instanceMatrix*stem;
   #endif
   float w=(0.02+min(1.,abs(position.y)*.37))*sin(windTime*1.56+stem.x*1.92+.74*stem.z+stem.y*.41);
   transformed.x+=w*.038;transformed.z+=w*.015;
   #include <project_vertex>`)
}
const wash=canvasTexture(128,128,p=>{
 const g=p.createRadialGradient(64,64,0,64,64,64)
 for(let [a,b] of [[0,.82],[.29,.55],[.65,.19],[1,0]])g.addColorStop(a,'rgba(9,23,24,'+b+')')
 p.fillStyle=g;p.fillRect(0,0,128,128)
})
const shade=new T.MeshBasicMaterial({map:wash,transparent:true,opacity:.61,depthWrite:false})
const plane=new T.PlaneGeometry(1,1)
export function contact(c,x,y,z,w,d=w){c.add(plane,shade,x,y,z,{rx:-pi/2,sx:w,sy:d})}
export const meadow=finish(0x86ad50,`
 float blades=valueN(plane*vec2(30.,26.));
 float m= fleck(plane*.531);
 float path= smoothstep(.35,.71,m+.083*blades);
 diffuseColor.rgb=mix(vec3(.079,.198,.059),vec3(.396,.554,.106),path);
 diffuseColor.rgb*=.73+.37*blades+.18*valueN(plane*4.3);`)
export const turf=finish(0x6d9753,`
 float patches=fleck(plane*.74);
 float fine=valueN(plane*vec2(15.,20.));
 diffuseColor.rgb*=vec3(.77,.93,.93)*(.38+.972*patches+.38*fine);
 diffuseColor.rgb+=vec3(.052,.061,.012)*smoothstep(.51,.79,patches+.064*fine);`)
export const footpath=finish(0xe3ccb0,`
 vec2 cell=vec2(plane.x,plane.y)*vec2(1.55,2.72);
 cell.x+=.5*mod(floor(cell.y),2.);
 vec2 edge=min(fract(cell),1.-fract(cell));
 float seam=1.-smoothstep(.018,.054+length(fwidth(cell))*.19,min(edge.x,edge.y));
 float grit=hash21(floor(plane*27.));
 diffuseColor.rgb*=.923+.14*hash21(floor(cell))+.06*(grit-.5)-.178*seam;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.283,.332,.093),.55*smoothstep(.58,.79,fleck(.763*plane)+grit*.088));`)
const shades={
 spring:[0x235735,0x367045,0x689438,0x81af39,0xc2d653],
 lime:[0x305633,0x567230,0x8ba93d,0xacbf43,0xe3d76d],
 teal:[0x143e3e,0x226549,0x38804c,0x529e50,0x9dc148],
 sakura:[0x722c46,0xc24b68,0xf5828a,0xffaba0,0xffd2af],
 maple:[0x762d27,0xb74322,0xe86a2c,0xf5a92c,0xffd675]
}
const catalog=new Map()
function bunch(hue,twig=false){
 const key=hue+twig
 if(catalog.has(key))return catalog.get(key)
 const b=new Scatter(),pal=shades[hue]
 for(let i=0;i<(twig?48:116);i++){
   const a=i*2.4,q=rand(-.91,.99),r=Math.sqrt(1-q*q)*rand(.45,.76),t=Math.floor((q+1)*1.7)
   const x=r*Math.cos(a),z=r*Math.sin(a)
   const col=pal[Math.min(4,t+(R()>.44?1:0))]
   b.blade(x,q*.66,z,pi/2-a,rand(.224,.495),q*.207+rand(-.27,.29),rand(.099,.204),col,.42,.47)
 }
 const g=mesh(b.p,b.i,b.col)
 catalog.set(key,g);return g
}
const rough=finish(0x663a22,`
 float grain=fleck(vec2((site.x*.79+site.z)*21.+sin(site.y*3.6)*.18,site.y*1.8));
 diffuseColor.rgb*=.49+grain;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.141,.023),.71*smoothstep(.46,.61,grain-.59*site.y));`)
const stem=loft(ring(9,0,.132),[[.216,-.042],[.123,.21],[.092,.891,.03],[.072,1.31,-.025],[.006,1.764,.119]])
const core=new T.IcosahedronGeometry(.734,0)
export function shrub(c,x,y,z,s,hue='teal',twig=true){
 c.add(core,shades[hue][1],x,y,z,{sx:s,sy:s*.743,sz:s,ry:x*2})
 c.add(bunch(hue,twig),foliage,x,y,z,{sx:s,sy:s*.927,sz:s,ry:z+x*.428})
}
export function foliageTree(c,x,z,size,pine){
 const turn=R()*tau
 // Keep foliage randomization independent of the road, player and NPC seeds.
 if(!pine)for(let i=0;i<10;i++)R()
 const a=c.at(x,0,z,turn,size),[u,,v]=new T.Vector3().setFromMatrixPosition(a.pose).toArray()
 const distance=Math.hypot(u,v),far=distance>20.1
 const site=c.batch.site
 const shade=site==='labs'?'teal':site==='district'?'sakura':site==='campus'?'maple':site==='plaza'?'lime':'spring'
 isolated(Math.abs(Math.round(19513*u-7423*v)),()=>{
   const b=new Scatter()
   if(!far)contact(a,0,.066,0,2.134)
   if(pine){
     const q=far?.559:.411
     const base=a.at(0,-.016,0,0,q)
     cedar(base,b,0,0,0,rand(6.384,8.183),.293,rand(1.91,2.413),2.382,R()<.58?0:1,!far&&R()<.434)
     if(!far){fern(b,.373,.071,.047,.88);tufts(b,-.264,.09,.152,.979)}
     b.flush(base);return
   }
   a.add(stem,rough,0,0,0)
   const palette=R()<.373?shade:pick(['spring','teal','lime'])
   for(let i=0;i<5;i++){
     const t=i*2.406,h=1.238+i*.193,l=i===4?.168:rand(.368,.576),X=l*Math.sin(t),Z=l*Math.cos(t)
     a.rod([0,.72+i*.123,0],[X,h,Z],.046,rough)
     shrub(a,X,h,Z,rand(.514,.772),palette,far)
   }
   if(!far){
     for(let i=0;i<5;i++){
       const X=Math.sin(i*2.4),Z=Math.cos(i*2.4)
       a.rod([0,.256,0],[X*.367,.021,Z*.367],.049,rough)
       tufts(b,X*.243,.033,Z*.277,.822,5)
     }
     fern(b,-.262,.024,.194,.347);b.flush(a)
   }
 })
}
const rockMat=finish(0x657773,`
 float grain=fleck(plane*4.3);
 diffuseColor.rgb*=.56+.62*grain;
 float nest=smoothstep(.23,.93,normalize(cross(dFdx(site),dFdy(site))).y)*smoothstep(.237,.641,grain);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.219,.382,.079),nest);`)
const rock=loft(ring(8,.21,.177),[[.79,-.41],[1,.014],[.81,.486],[.513,.677]])
export function riverBed(c,x,z,s,flowerColor,b){
 const r=rand(.66,1.21)*s
 c.add(rock,rockMat,x,.054,z,{sx:r,sy:r,sz:s,ry:x*.613})
 c.add(rock,rockMat,x+.34*r,.056,z-.78*r,{sx:r*.561,sy:r*.849,sz:r*.76,ry:z})
 for(let i=0;i<5;i++)tufts(b,x+rand(-1,1)*s,.074,z+rand(-1,1)*s,s*1.8,7)
 fern(b,x,.211*s+.151,z,s*.867,R()>.68)
 for(let j=0;j<3;j++){
   const u=x+rand(-.853,.853)*s,v=z+rand(-.91,.91)*s,h=.151+rand(.529,1.144)*s
   b.blade(u,.051,v,0,.011,h,.017,0x6c9a4c)
   for(let i=0;i<5;i++)b.blade(u,h+.049,v,tau*i/5,.243*s,.117*s,.109*s,flowerColor)
   c.blob(.056*s,0xffc063,u,h+.091,v,{detail:0})
 }
}
export function border(c,x,z,X,Z,step,s,color){
 const b=new Scatter(),n=Math.max(1,Math.floor(Math.hypot(x-X,z-Z)/step))
 for(let j=0;j<=n;j++){
   const u=x+(X-x)*j/n+rand(-.123,.123),v=z+(Z-z)*j/n+rand(-.132,.132)
   if(j%3===0)riverBed(c,u,v,s*rand(.772,1.212),color,b)
   else {
     shrub(c,u,s*.267+.04,v,s*rand(.49,1.16),j%2?'spring':'teal')
     fern(b,u,.069,v,s*1.11)
   }
 }
 b.flush(c)
}
// Cascading fans of narrow, willow-green leaves. Branches and roots share
// the other trees' bark treatment, and the sprays sway with the same breeze.
export function willow(c,x,z,s){
 const a=c.at(x,0,z,0,s)
 a.add(stem,rough,0,0,0,{sy:1.264})
 contact(a,0,.046,0,2.11)
 isolated(42188+Math.round(x*230),()=>{
   const b=new Scatter()
   const light=[0x8dba45,0xb2d457,0x85b73c],deep=[0x47803c,0x26683a,0x548f38]
   for(let j=0;j<12;j++){
     const t=j*2.4,h=rand(1.74,2.398),u=Math.sin(t)*.591,v=Math.cos(t)*.591
     a.rod([0,.91,0],[u*.65,h-.121,v*.65],.058,rough)
     a.rod([u*.65,h-.121,v*.65],[u*1.41,h+.045,v*1.41],.039,rough)
     if(j%2===0)shrub(a,u,h+.023,v,.548,'teal')
     for(let k=0;k<6;k++){
       const dir=t+(k-2.5)*.123,r=rand(.815,1.286),len=rand(.603,1.576)
       const X=Math.sin(dir),Z=Math.cos(dir),paint=R()>.56?light:deep
       for(let i=0;i<10;i++){
         const f=i/10,p=r*(.645+.37*Math.sin(f*1.858))
         const height=h+.323-len*f*f
         const col=pick(i>6&&R()>.286?light:paint)
         for(let sign of [-1,1])b.blade(X*p,height,Z*p,dir+sign*rand(.398,1.185),.057+.198*(1-f),.029-len*(.11+f*.213),.038+rand(.002,.028),col,.205,.575)
       }
     }
     if(j%2===0){a.rod([u*.64,0,v*.64],[0,.366,0],.075,rough);fern(b,u*.577,.031,v*.577,.432)}
   }
   b.flush(a,foliage)
 })
}
