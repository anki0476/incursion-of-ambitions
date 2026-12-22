// An icosahedral fault network. Shared edge samples are warped in unit-sphere
// space before displacement, so the shelf and seafloor meet until the shock arrives.
import * as T from 'three'
import {radius as R,V,ease} from 'orbit'
import {random as rand,pick} from 'studio'
const C=n=>new T.Color(n)
const {sin,cos,pow,max}=Math
const biomes=[
 [0x0b447e,0x31c2ba,0x86b54e,0x467c39,0x24573e,0xd79635,0x5bbaff],
 [0x172d78,0x44dbe7,0x71bcb5,0x526ca1,0x22426b,0x30b7bf,0x5be4ff],
 [0x204193,0x48a7ec,0xd9a94a,0xc06136,0x9f3c30,0xffba45,0xff9956],
 [0x184698,0x27caad,0x95bc48,0x539040,0x27644b,0xef8941,0xffce6d],
 [0x313b9d,0x7babe9,0xe69794,0xb85c76,0x8c3867,0xffb051,0xd992ff],
 [],
 [0x074e8b,0x19cbcd,0xa8c853,0x509456,0x105854,0x66b54d,0x59d4ff]
]
const pebble=new T.IcosahedronGeometry(1,0).attributes.position
const ice=C(0xe5f3ff),beach=C(0xffd58b),stone=C(0x817078)
function field({x,y,z},s,seed){
  x=x*s+seed*2.3;y=y*s+seed*.4;z=z*s-seed
  return (sin(x+sin(1.4*z))*cos(z+y)+sin(1.3*y+cos(x*.7))*cos(z*.9)+sin(z+x*.6)*cos(y*1.21-x*.49))*.54
}
function terrain(v,i,palette){
  const d=v.clone().normalize()
  d.add(V(field(d,8,2)+.29*field(d,23,2),field(d,9,1)+.32*field(d,24,1),field(d,8,4)+.33*field(d,26,4)).multiplyScalar(.046)).normalize()
  const n=field(d,3.5,i)+field(d,8.1,i)*.55+field(d,16,i)*.23+field(d,31,i)*.12
  const hill=n-.028
  const land=ease(hill,-.056,.086)
  const height=R+.048*land+pow(max(0,hill-.11),1.55)*.313+.089*land*field(d,24,i)
  const [deep,shoal,grass,moss]=palette
  const snow=ease(hill,.935,1.12)
  const c=deep.clone().lerp(shoal,ease(hill,-.57,-.11)).lerp(ice,.65*ease(hill,-.121,-.052))
  const ground=beach.clone().lerp(grass,ease(hill,.067,.21)).lerp(moss,ease(hill,.24,.654))
    .lerp(stone,ease(hill,.67,.86)).lerp(ice,snow)
  c.lerp(ground,land)
  c.multiplyScalar(.954+.15*field(d,21,i)+.12*field(d,46,i))
  return {p:d.clone().multiplyScalar(height),c,d,hill}
}
// Vary the reflected light on the water using coordinates preserved before
// separation. Highlights and fine surface colour travel with a turning plate.
const seaTime={value:0}
export function currentTime(t){seaTime.value=t}
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82})
material.onBeforeCompile=shader=>{
  shader.uniforms.seaTime=seaTime
  shader.vertexShader='attribute vec3 original; varying vec3 coast;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n coast=original;')
  shader.fragmentShader='varying vec3 coast; uniform float seaTime;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=normalize(coast);
      float wave=dot(p,vec3(25.,17.,28.))+sin(p.z*37.+p.x*23.);
      float curl=3.6*sin(59.*p.x+sin(p.z*32.))+2.2*sin(p.z*75.+wave);
      float streak=sin(p.y*134.+wave+sin(wave*.538)+seaTime*1.39+curl);
      float grain=sin(p.y*321.-wave*3.+seaTime*1.25+curl)+sin(wave*12.+p.z*128.-curl);
      float sea=1.-smoothstep(4.244,4.278,length(coast));
      float shoal=smoothstep(.097,.48,diffuseColor.g);
      float whitecap=pow(max(0.,streak*.66+grain*.19),5.);
      diffuseColor.rgb*=.978+sea*(.038*grain+.022*streak+.069*sin(wave));
      diffuseColor.rgb+=sea*vec3(.21,.45,.51)*whitecap*(.31+.93*shoal);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.402+.031*grain,sea);
    `)
    .replace('#include <opaque_fragment>',`
      float shade=smoothstep(-.87,.49,dot(normal,normalize(vec3(.69,.79,.18))));
      outgoingLight*=mix(vec3(.38,.49,.76),vec3(1.),shade);
      #include <opaque_fragment>
    `)
}
// All surface dressing is welded to its parent chunk. One draw per moving plate.
function plate(parent,i,palette,corners){
  const positions=[],colors=[],core=[],heat=[]
  const center=V()
  const put=(v,c)=>{positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b)}
  const tri=(a,b,c,color)=>{put(a,color);put(b,color);put(c,color)}
  const verts=[]
  const n=17
  for(let k=0;k<=n;k++){
    const row=[]
    for(let j=0;j<=n-k;j++){
      const d=corners[0].clone().multiplyScalar((n-j-k)/n).addScaledVector(corners[1],j/n).addScaledVector(corners[2],k/n)
      const v=terrain(d,i,palette)
      center.add(v.p)
      row.push(v)
    }
    verts.push(row)
  }
  center.divideScalar((n+2)*(n+1)*.5)
  function face(a,b,c){
    for(const v of [a,b,c])put(v.p,v.c)
    const r=rand()
    if(a.hill>.96)return
    const p=a.p.clone().add(b.p).add(c.p).multiplyScalar(1/3)
    const up=p.clone().normalize()
    const right=up.clone().cross(V(0,1,0)).normalize(),forward=right.clone().cross(up)
    const at=(x,y,z)=>p.clone().addScaledVector(up,y).addScaledVector(right,x).addScaledVector(forward,z)
    const rock=(x,y,z,w,h,color)=>{
      for(let k=0;k<pebble.count;k++){
        put(at(x+w*pebble.getX(k),y+h*pebble.getY(k),z+w*pebble.getZ(k)),color)
      }
    }
    if(a.hill<-.09){
      if(r<.067){
        const l=.023+.105*rand()
        tri(at(l,.014,0),at(-l,.014,0),at(-l*.16,.016,.023),palette[1].clone().lerp(ice,.36))
      }
    }else if(a.hill<.17||a.hill>.755){
      if(r<.103&&a.hill>.04){
        const l=.046+rand()*.136
        rock(0,.024,0,l,l*.87,stone)
        rock(l,.022,0,l*.53,l*.46,beach)
      }
    }else if(r<.105){
      const l=.072+rand()**1.6*.24
      const leaf=pick([palette[4],palette[4],palette[5]]).clone().multiplyScalar(.67+rand()*.52)
      if(i===4||i===3||rand()<.23){
        rock(0,l*.26,0,l*.49,l*.67,leaf)
        rock(-l*.39,l*.26,0,l*.26,l*.41,palette[5])
      }else{
        for(let t=0;t<2;t++){
          const v=(j)=>at(l*cos(j*1.0472)*(.41-t*.105),l*(t*.514-.074),l*sin(j*1.0472)*(.41-t*.105))
          for(let j=0;j<6;j++)tri(v(j+1),v(j),at(0,l*(.993+t*.39),0),leaf)
        }
      }
    }
  }
  for(let k=0;k<n;k++)for(let j=0;j<n-k;j++){
    const a=verts[k],b=verts[k+1]
    face(a[j],a[j+1],b[j])
    if(j+k+1<n)face(b[j],a[j+1],b[j+1])
  }
  // Cut faces: a dark basalt lip over increasingly incandescent rock.
  const lava=(p,t)=>{
    core.push(p.x,p.y,p.z)
    const x=.86+.18*sin(p.x*19+p.y*8)*sin(p.z*14)
    heat.push(t*x,t*t*.24*x,t*t*t*.032)
  }
  const hub=center.clone().setLength(R*.59)
  const cut=(a,b)=>{
    const u=a.p.clone().multiplyScalar(.969),v=b.p.clone().multiplyScalar(.969)
    const m=a.p.clone().multiplyScalar(.735),l=b.p.clone().multiplyScalar(.735)
    const o=C(0x593243)
    tri(a.p,u,b.p,o);tri(b.p,u,v,o)
    lava(u,.13);lava(m,2.42);lava(v,.13)
    lava(v,.13);lava(m,2.42);lava(l,2.42)
    lava(l,1.34);lava(m,1.34);lava(hub,.3)
  }
  for(let j=0;j<n;j++){
    cut(verts[0][j],verts[0][j+1]);cut(verts[j][n-j],verts[j+1][n-j-1]);cut(verts[j+1][0],verts[j][0])
  }
  function mesh(p,c,m){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    if(m===material)g.setAttribute('original',g.getAttribute('position').clone())
    g.translate(-center.x,-center.y,-center.z)
    g.computeVertexNormals()
    return new T.Mesh(g,m)
  }
  const shell=mesh(positions,colors,material)
  shell.receiveShadow=true;shell.castShadow=true
  const veins=mesh(core,heat,parent.userData.lava)
  shell.add(veins);parent.add(shell)
  shell.position.copy(center)
  return {shell,veins,center,dir:center.clone().normalize(),spin:V(rand()-.5,rand()-.5,rand()-.5).normalize(),seed:rand(),mass:rand()}
}
export function crust(root,i){
  const palette=biomes[i].map(C),plates=[]
  const geo=new T.IcosahedronGeometry(1,1),v=geo.attributes.position

  for(let k=0;k<v.count;k+=3){
    plates.push(plate(root,i,palette,[0,1,2].map(j=>V().fromBufferAttribute(v,k+j))))
  }
  geo.dispose()
  return {plates,palette}
}
