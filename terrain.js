import * as T from 'three'
import { mat } from 'kit'
import { pi,tau,random as rand,pick } from 'studio'

export const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export const oval=(x,z,w,d)=>(1-Math.hypot(x/w,z/d))*Math.min(w,d)
export const join=(a,b,k=.78)=>Math.max(a,b)+(k>0?Math.max(k-Math.abs(a-b),0)**2/(4*k):0)

// An elevation field in world coordinates. Coast distance comes from the same
// samples used for geometry, so foam also follows rivers and inland lakes.
function distances(h,n,step) {
  const d=new Float32Array(n*n).fill(12)
  const root2=step*Math.SQRT2
  function edge(i,j){
    if((h[i]>0)===(h[j]>0))return
    const t=step*h[i]/(h[i]-h[j])
    d[i]=Math.min(d[i],t)
    d[j]=Math.min(d[j],step-t)
  }
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const k=j*n+i
    if(i)edge(k,k-1)
    if(j)edge(k,k-n)
  }
  for(const s of [1,-1]){
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const k=s===1?y*n+x:d.length-1-y*n-x
      if(x)d[k]=Math.min(d[k],d[k-s]+step)
      if(!y)continue
      const l=k-s*n
      d[k]=Math.min(d[k],d[l]+step)
      if(x)d[k]=Math.min(d[k],d[l-s]+root2)
      if(x<n-1)d[k]=Math.min(d[k],d[l+s]+root2)
    }
  }
  return d
}

export function createTerrain({
  height, cover=null, depth=null, span=48, segments=384, water=true, land=true,
  oceanSpan=Math.max(255,span), colors={}
}={}){
  if(land && typeof height!=='function')throw Error('Pass height(x,z) or use land:false')
  if(!(span>0 && Number.isInteger(segments) && segments>1))throw Error('Invalid terrain span or segments')
  const ground=height??(()=>-1)
  const n=segments+1, step=span/segments
  const field=new Uint8ClampedArray(n*n*4)
  const h=new Float32Array(n*n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
    const x=i*step-span/2,z=j*step-span/2,k=j*n+i
    const y=ground(x,z)
    if(!Number.isFinite(y))throw Error('Non-finite ground height at '+x+','+z)
    h[k]=y
    field[k*4+2]=255*(cover?cover(x,z,y):smooth(.51,.82,y)*(.09+.81*smooth(1.55,2.51,y)))
    field[k*4+3]=255*(depth?depth(x,z,y):0)
  }
  if(water){
    const d=distances(h,n,step)
    for(let k=0;k<h.length;k++)field[k*4]=196+(h[k]>0?1:-1)*d[k]*16
  }
  function shoal(x,z,w,d,submerged=true,ao=1){
    const u=x/step+segments/2,v=z/step+segments/2
    const r=Math.ceil((Math.max(w,d)+(submerged?12.3:1.6))/step)
    for(let j=Math.max(0,Math.floor(v-r));j<Math.min(n,v+r+1);j++){
      for(let i=Math.max(0,Math.floor(u-r));i<Math.min(n,u+r+1);i++){
        const dx=(i-u)*step,dz=(j-v)*step
        const dist=Math.min(oval(dx,dz,w,d),Math.max(w,d)-Math.hypot(dx,dz))
        const k=(j*n+i)*4
        if(submerged)field[k]=Math.max(field[k],196+dist*16)
        field[k+1]=Math.max(field[k+1],255*ao*smooth(-1.55,.38,dist))
      }
    }
  }
  const stone=colors.stone!=null?mat(colors.stone):null
  const capMaterial=colors.cap!=null?mat(colors.cap):null
  function rock(c,x,z,y,w,d,bottom=-.72,cap=false,m=null){
    const tall=y-bottom
    c.add(column(7+Math.floor(rand()*3)),m||stone||pick(stones),x,bottom,z,{sx:w,sy:tall,sz:d})
    if(cap)c.add(column(11,true),capMaterial||pick(greens),x,y-.082,z,{sx:w*.822,sy:Math.min(w,1.34),sz:d*.817})
    shoal(x,z,w*.92,d*.92,bottom<0&&y>0)
  }
  function build(root){
    const tex=new T.DataTexture(new Uint8Array(field.buffer),n,n)
    tex.minFilter=tex.magFilter=T.LinearFilter
    tex.needsUpdate=true
    const time={value:0}
    const uniformColor=(name,r,g,b)=>({value:colors[name]!=null?new T.Color(colors[name]):new T.Color(r,g,b)})
    const uniforms={
      coastMap:{value:tex},tick:time,coastScale:{value:segments/(span*n)},
      wet:uniformColor('wet',.89,.435,.216),dry:uniformColor('dry',.998,.758,.536),
      coverLow:uniformColor('coverLow',.29,.466,.039),coverHigh:uniformColor('coverHigh',.641,.794,.116),
      edgeTint:uniformColor('edge',.087,.848,.855),bayTint:uniformColor('bay',.001,.576,.757),
      deepTint:uniformColor('deep',.001,.219,.584),poolTint:uniformColor('pool',.003,.217,.398),
      froth:uniformColor('foam',.865,.994,1.),mistTint:uniformColor('horizon',.164,.608,.818),
      hazeStart:{value:span*.42}
    }
    if(!water&&colors.wet==null)uniforms.wet=uniforms.dry
    function paint(surface, code){
      surface.customProgramCacheKey=()=>code
      surface.onBeforeCompile=s=>{
        Object.assign(s.uniforms,uniforms)
        s.vertexShader='varying vec3 point;\n'+s.vertexShader.replace('#include <project_vertex>',`
          point=(modelMatrix*vec4(transformed,1.)).xyz;
          #include <project_vertex>
        `)
        s.fragmentShader='varying vec3 point; uniform sampler2D coastMap; uniform float tick,coastScale,hazeStart; uniform vec3 wet,dry,coverLow,coverHigh,edgeTint,bayTint,deepTint,poolTint,froth,mistTint;\n'+noise+s.fragmentShader.replace('#include <color_fragment>',`
          vec2 p=point.xz;
          vec4 data=texture2D(coastMap,.5+p*coastScale);
          float d=(196.-data.x*255.)/16.;
          float outside=length(max(abs(p)-.5/coastScale,vec2(0.)));
          if(outside>0.){
            d=max(0.,d)+outside;
            data.ga*=1.-smoothstep(0.,1.,outside);
          }
          `+code)
      }
      return surface
    }
    if(land){
      const terrain=new T.PlaneGeometry(span,span,segments,segments)
      terrain.rotateX(-pi/2)
      const a=terrain.attributes.position
      for(let i=0;i<a.count;i++) a.setY(i,h[i])
      terrain.computeVertexNormals()
      const sand=paint(new T.MeshStandardMaterial({roughness:1}),`
        float grain=noise(p*24.)-.5;
        float patches=noise(p*2.1)*.45+noise(p*5.)*.18+noise(p*.64)*.9+grain*.11;
        vec3 sand=mix(wet,dry,smoothstep(.012,.87,point.y));
        sand*=.937+patches*.087+grain*.041;
        float patchMask=patches-.76+data.b+.34*data.y;
        float grass=smoothstep(.43,.58,patchMask)*smoothstep(0.,.09,data.b);
        vec3 greens=mix(coverLow,coverHigh,smoothstep(.28,1.57,patches));
        diffuseColor.rgb=mix(sand,greens,grass)*mix(vec3(1.),vec3(.407,.441,.47),data.y);
      `)
      const island=new T.Mesh(terrain,sand)
      island.receiveShadow=island.castShadow=true
      root.add(island)
    }
    if(water){
      const water=paint(new T.MeshStandardMaterial({roughness:.88}),`
        float n=noise(p*.48+vec2(tick*.087,0.));
        float ripple=noise(p*1.59+vec2(0.,tick*.19))-.5;
        float wave=noise(p*vec2(.86,4.1)+vec2(tick*.15,-tick*.43)+.32*ripple);
        float shore=d+.25*ripple+.062*sin(tick*1.6+p.x*2.)+.048*sin(6.*p.y+tick);
        vec3 aqua=mix(edgeTint,bayTint,smoothstep(0.,2.36,shore+.63*n));
        vec3 sea=mix(aqua,deepTint,smoothstep(.01,7.54,d+1.44*n+1.69*ripple));
        sea=mix(sea,poolTint,data.a*.86*smoothstep(.08,1.09,d));
        sea*=.894+.18*n+.047*wave;
        sea*=1.-.34*data.y;
        float crest=1.-smoothstep(.035,.105,abs(shore-.158));
        float foam=1.-smoothstep(.06,.39,shore+.218*wave);
        float lace=(1.-smoothstep(.033,.093,abs(shore-.462-.11*sin(5.*ripple+tick))))*smoothstep(.34,.75,n+.53*ripple);
        float glint=smoothstep(.819,.937,wave)*smoothstep(.553,.768,n)*.385;
        sea=mix(sea,froth,clamp(.58*crest+.57*foam+.46*lace+glint,0.,1.));
        diffuseColor.rgb=sea;
        diffuseColor.rgb*=1.116;
        float seabreeze=smoothstep(hazeStart,hazeStart+52.,length(p));
        diffuseColor.rgb=mix(diffuseColor.rgb,mistTint,seabreeze);
      `)
      const ocean=new T.Mesh(new T.PlaneGeometry(oceanSpan,oceanSpan).rotateX(-pi/2),water)
      ocean.receiveShadow=true
      root.add(ocean)
    }
    return t=>{time.value=t}
  }
  return {ground,rock,shoal,build}
}

const noise=`
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
`

const stones=[0xa38979,0xbca390,0xb29380,0xad9987,0xb29885,0xb9a593,0xa88b81].map(c=>mat(c))
const greens=[0x98bd39,0xb5cd4b,0xaaca41,0x89b334].map(c=>mat(c))
// Tapered basalt columns. A narrow chamfer follows each irregular crown.
function column(n,cap=false) {
  const vertices=[], indices=[]
  const rings=cap?[[.77,-.268],[1.022,-.047],[.995,.037],[.855,.101],[.45,.132]]:[[1.12,0],[1.035,.18],[.898,.734],[.782,.931],[.613,.984],[.283,1]]
  const points=Array.from({length:n},(_,i)=>[tau*(i+rand()*.38)/n,.87+rand()*.29,rand()-.5])
  const sx=(rand()-.5)*.46,sz=(rand()-.5)*.46
  for(const [k,[r,y]] of rings.entries())for(let i=0;i<n;i++){
    const [a,w,j]=points[i]
    const b=a+(k===2?.078:0)
    vertices.push(Math.cos(b)*r*w+sx*y,y+j*(cap?.065:k===2?.205:.061),Math.sin(b)*r*w+sz*y)
    const q=k*n+i,l=k*n+(i+1)%n
    if(k)indices.push(q-n,q,l,l,l-n,q-n)
  }
  const end=(rings.length-1)*n
  for(let i=1;i<n-1;i++)indices.push(end,end+i+1,end+i,0,i,i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  const flat=g.toNonIndexed(), norm=flat.attributes.normal.array.slice()
  flat.computeVertexNormals()
  const out=flat.attributes.normal
  for(let j=0;j<norm.length;j++)out.array[j]=out.array[j]*.66+norm[j]*.34
  flat.normalizeNormals()
  return flat
}
export function pebble(c,x,y,z,s,m=null){
  c.blob(s,m||pick(stones),x,y,z,{sx:1.25,sy:.48+rand()*.44,sz:.87,ry:rand()*pi,rz:rand()*.5,detail:s>.19?1:0})
}

