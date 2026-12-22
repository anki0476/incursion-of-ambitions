import * as T from 'three'
import {random as R,pick,tau} from 'studio'
import {rand,cos,sine,mesh,tufts,fern,finish,mix} from 'forms'
import {mat} from 'kit'

const bark=finish(0xffffff,`
 float grooves=fleck(vec2((site.x+site.z)*12.+sin(site.y*1.7)*.25,site.y*.87));
 diffuseColor.rgb*=.65+.51*grooves;
 float moss=smoothstep(.49,.64,fleck(plane*1.83)-.23*(site.y-2.53));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.154,.023),.85*moss);`,{vertexColors:true})
const barkColors=[0x62432c,0x67432a,0x4b3127,0x573925,0x73482f,0x68432c,0x513627]
// Folded sprays, with a cinnamon-coloured branch and pairs of long drooping sidelets.
function spray(lite=false){
 const positions=[],colors=[],idx=[]
 const A=rand(.45,.64),dip=rand(.68,.86),bend=rand(-.13,.13),spread=rand(.245,.315)
 function point(t,x,off,l,f){
   const s=Math.max(0,Math.min(1,t))
   positions.push(x+bend*s*s,-dip*t+A*t*(1.-t)-.48*Math.abs(x)-off,t)
   const v=(.49+.69*s)*(l||1)
   colors.push(v*(.67+.74*s*s)*f,v*(.81+.33*s)*f,v*(1.3-.62*s)*f)
   return positions.length/3-1
 }
 function lobe(s,t,x0,x1,w,f,drop=0){
   let k=point(s,x0,-.008,1,f)
   for(let j=0;j<2;j++){
    const g=j?.76:.407,mt=mix(s,t,g),mx=mix(x0,x1,g),mw=w*(j?.64:1)
    point(mt,mx-mw,drop*g+.014,.91,f);point(mt,mx,drop*g-.012,1.06,f);point(mt,mx+mw,drop*g+.014,.83,f)
   }
   point(t,x1,drop+.035,1.09,f)
   idx.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+5,k+2,k+5,k+3,k+3,k+5,k+6,k+4,k+7,k+5,k+5,k+7,k+6)
 }
 lobe(-.01,1.025,0,0,.087,.94)
 for(let s of [-1,1]){
   let n=lite?2:6
   for(let j=0;j<n;j++){
     const a=(j+.08+R()*.38)/n
     lobe(a*.81,.38+.589*a+rand(-.074,.052),0,s*(spread*(1.-a*.78))*rand(.88,1.18),lite?.094:.053,rand(.77,1.11),rand(-.018,.037))
   }
 }
 return mesh(positions,idx,colors)
}
const families=[0x37643b,0x4d7935,0x6d8e34,0x9aad32,0x2c583a,0x597e33,0xa9be3b]
const canopyDay={value:1},breeze={value:0}
export function warmTips(night,t){canopyDay.value=1-night;breeze.value=t}
const green=families.map(col=>{
 const m=mat(col,{vertexColors:true,side:T.DoubleSide,roughness:.96})
 m.onBeforeCompile=s=>{
   s.uniforms.canopyDay=canopyDay;s.uniforms.breeze=breeze
   s.vertexShader='uniform float breeze; varying vec2 tip;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec4 wp=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       wp=instanceMatrix*wp;
     #endif
     wp=modelMatrix*wp;
     tip=vec2(smoothstep(.37,1.04,position.z),.55+.24*sin(wp.x*2.3+wp.y+wp.z*1.42)+.21*sin(wp.y*4.-wp.x*.63));
     transformed.x+=tip.x*.019*sin(1.46*breeze+wp.y*.72+wp.x*.62+wp.z*.383);
     transformed.y+=tip.x*.009*cos(breeze*1.57+wp.x*.65+wp.z*.32);
     #include <project_vertex>`)
   s.fragmentShader='varying vec2 tip; uniform float canopyDay;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=canopyDay*tip.x*pow(tip.y,2.)*(vec3(.162,.191,.013)+diffuseColor.rgb*.68);
      #include <opaque_fragment>`)
 }
 return m
})
function stalk(p,knots,r,base,n=8){
 const curve=new T.CatmullRomCurve3(knots.map(v=>new T.Vector3(...v)))
 const pts=curve.getPoints(r.length-1),frames=curve.computeFrenetFrames(r.length-1,false)
 const k=p.v.length/3
 for(let i=0;i<r.length;i++)for(let j=0;j<n;j++){
  const a=j*tau/n,v=pts[i].clone()
  v.addScaledVector(frames.normals[i],r[i]*cos(a))
  v.addScaledVector(frames.binormals[i],r[i]*sine(a))
  p.v.push(...v.toArray())
  const f=.74+.26*cos(j*2.5)
  p.c.push(base.r*f,base.g*f,base.b*f)
  const b=k+i*n+j,d=k+i*n+(j+1)%n
  if(i>0)p.i.push(b-n,d-n,b,b,d-n,d)
 }
}
function bole(c,B,x,y,z,h,r,dx,dz,detail){
 const p={v:[],c:[],i:[]},n=detail?20:9
 const rays=Array.from({length:n},(_,j)=>[j*tau/n+rand(-.048,.048),rand(.92,1.08),rand(0,.58),new T.Color(pick(barkColors))])
 for(let [i,[t,radius,flare]] of [[-.13,1.9,1.25],[.012,1.28,1.1],[.067,1.05,.44],[.21,.94,.14],[.43,.897,.1],[.72,.66,.02],[1,.036,0]].entries()){
  for(let j=0;j<n;j++){
   const [a,wide,fl,base]=rays[j],k=r*(wide*radius+fl*flare),turn=a+t*.26
   p.v.push(dx*t+k*sine(turn)+.1*sine(8*t),h*t,dz*t+k*cos(turn))
   const f=rand(.91,1.05)
   p.c.push(base.r*f,base.g*f,base.b*f)
   const b=i*n+j,d=i*n+(j+1)%n
   if(i>0)p.i.push(b-n,d-n,b,b,d-n,d)
  }
 }
 if(detail){
  // Buttresses twist down the bank and disappear into moss.
  const extremity=y>3
  for(let i=0;i<7;i++){
   const a=i*tau/7+R()*.36,l=(extremity?1.26:rand(2.12,3.07)*r)
   const s=sine(a),u=cos(a),k=rand(-.4,.4),t=sine(a+k),v=cos(a+k)
   let pts=[[s*r*.62,r*2.82,u*r*.62],[s*r*.94,r*1.11,u*r*.94],[t*l*.73,.16,v*l*.73],[s*l,.017,u*l],[s*l*1.21,-.28,u*l*1.21]]
   if(extremity)pts.push([s*l*.829,-1.352,u*l*.829])
   stalk(p,pts,[.031,.32,.45,.486,.41,.317,.248,.2,.146,.103,.01].map(f=>f*r),new T.Color(pick(barkColors)))
   if(R()<.66)tufts(B,x+l*.65*t,y-.054,z+l*.65*v,.88)
  }
  for(let j=0;j<n;j+=2){
   const [a,,fl,base]=rays[j],s=sine(a),u=cos(a),t=rand(.28,.64)
   stalk(p,[[s*r*1.27,.14,u*r*1.27],[s*r*1.04+dx*.1+.068,h*.1,u*r*1.04+dz*.1],[s*r*.95+dx*.24+.097,h*.24,u*r*.95+dz*.24],[s*r*.64+dx*t,h*t,u*r*.64+dz*t]],[.023,.053,.064,.05,.042,.032,.012,.001],base.clone().multiplyScalar(j%4?1.34:.58),4)
  }
 }
 c.add(mesh(p.v,p.i,p.c),bark,x,y,z)
}
const sprays=[spray(),spray(),spray()],distant=spray(true)
export function cedar(c,b,x,y,z,h,r,reach,start,style=0,detail=true,baseTilt=0){
  const dx=rand(-.044,.044)*h+baseTilt,dz=rand(-.035,.035)*h
  bole(c,b,x,y,z,h,r,dx,dz,detail)
  const layers=Math.max(3,Math.ceil((h-start)/(detail?.89:1.419)))
  const shift=R()*6
  for(let k=0;k<=layers;k++){
    const t=k/layers,level=mix(start,h+.11,t),count=Math.round((detail?9:6)-t*3.8)
    const tier=reach*(.194+.795*Math.pow(1-t,.79))
    const U=x+dx*level/h+.1*sine(8*level/h),V=z+dz*level/h
    const index=style===2?[2,3,5,3,6]:style===1?[0,1,5,2,3]:[4,0,1,5,2]
    for(let j=0;j<count;j++){
      let a=shift+tau*j/count+k*1.89+rand(-.157,.157),l=tier*rand(.76,1.19)
      if(k===0 && R()<.18)continue
      const lobes=index[Math.min(4,Math.max(0,Math.floor(2.8*t+rand(-.95,2.44))))]
      const g=detail?pick(sprays):distant
      // Each whorl overlaps the one below but exposes bright tips to the sky.
      c.add(g,green[lobes],U,y+level+rand(-.14,.14),V,{ry:a,sz:l,sx:l*rand(1.11,1.45),sy:l*rand(.72,1.31)+.17})
    }
  }
  if(detail&&start>3.6)for(let j=0;j<5;j++){
    const t=rand(.27,.54),a=R()*tau
    if(h*t>start+.34)continue
    const X=x+dx*t+.08,Z=z+dz*t,Y=y+h*t,L=r*rand(1.3,2.66)
    const end=[X+L*sine(a),Y-.29,Z+L*cos(a)]
    c.rod([X,Y,Z],end,r*.105,0x543826)
    if(j%2)c.rod(end,[end[0]+.25*sine(a+.32),end[1]-.18,end[2]+.25*cos(a+.32)],r*.047,0x6b4931)
  }
 }


