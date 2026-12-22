import * as T from 'three'
import {group,canvasTexture} from 'kit'
import {V,ease,span,radius as R} from 'orbit'
import {random as rand,tau} from 'studio'

function plume(root,n,rock){
  const geo=rock?new T.DodecahedronGeometry(1,0):new T.ConeGeometry(1,1,5)
  const mat=rock?new T.MeshStandardMaterial({roughness:.92,flatShading:true}):new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const parts=new T.InstancedMesh(geo,mat,n)
  parts.frustumCulled=false
  root.add(parts)
  const dummy=new T.Object3D(),up=V(0,1,0),tint=new T.Color()
  const particles=Array.from({length:n},(_,j)=>{
    const a=rand()*tau
    const scatter=(rand()-.5)*(.21+rand()**2*1.6)
    const dir=V(scatter,Math.cos(a),Math.sin(a)).normalize()
    const speed=(rock?2.26:4.72)+rand()**2*(rock?6.78:12.54)
    const radius=rock?.044+rand()**3*.234:.009+rand()**3*.036
    return {dir,a,speed,radius,seed:rand(),birth:rand()**2*(rock?.98:1.38),life:rock?4.32:.58+rand()*1.86}
  })
  return age=>{
    parts.visible=age>0
    if(!parts.visible)return
    let count=0
    for(const {dir,a,speed,radius,seed,birth,life} of particles){
      const t=age-birth
      if(t<=0||t>life)continue
      const u=t/life
      const d=.23+speed*(t+.14*(1-Math.exp(-t*9)))/(1+.227*t)
      dummy.position.copy(dir).multiplyScalar(d)
      dummy.position.y-=t*t*.34
      dummy.position.x*=1+t*.36
      const w=radius*(1-ease(u,.65,1))
      if(rock){
        dummy.rotation.set(a+t*3.1,seed*7+t*2.8,t*5)
        dummy.scale.set(w*.74,w*(1+seed),w)
        const heat=Math.exp(-t*2.61)
        tint.setRGB(.09+heat*2.6,.038+.38*heat,.049+.012*heat)
      }else{
        dummy.quaternion.setFromUnitVectors(up,dir)
        dummy.scale.set(w,(1-u)*(.19+seed*1.52)*Math.min(1,t*8),w)
        tint.setRGB(3.25,.26+1.35*seed,.061+.31*seed)
      }
      dummy.updateMatrix()
      parts.setMatrixAt(count,dummy.matrix)
      parts.setColorAt(count++,tint)
    }
    parts.count=count
    parts.instanceMatrix.needsUpdate=true
    if(parts.instanceColor)parts.instanceColor.needsUpdate=true
  }
}
// A conical pressure front expanding perpendicular to the approach axis.
function shockwave(root,delay,tilt){
  const g=new T.RingGeometry(.74,1,176,9)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,uniforms:{power:{value:0}},
    vertexShader:`varying vec2 p;
    void main(){
      p=position.xy;
      float a=atan(p.y,p.x);
      float ripple=sin(7.*a)*.009+sin(21.*a+1.4)*.006+sin(a*51.)*.002;
      vec3 v=vec3(p*(1.+ripple),(.98-length(p))*.36+.03*cos(a*4.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
    fragmentShader:`varying vec2 p;uniform float power;
    void main(){
      float r=length(p);
      float hot=exp(-abs(.964-r)*156.);
      float tail=smoothstep(.74,.96,r)*(1.-smoothstep(.966,1.,r));
      gl_FragColor=vec4(vec3(1.,.28,.045)*tail*.55+vec3(2.8,1.42,.408)*hot,power);
    }`})
  const ring=new T.Mesh(g,m)
  ring.rotation.y=Math.PI*.5+tilt
  root.add(ring)
  return age=>{
    const t=age-delay
    ring.visible=t>0&&t<2.16
    ring.scale.setScalar(Math.max(.001,t*12.6/(1+.35*t)))
    m.uniforms.power.value=(1-ease(t,.16,1.74))*(delay?.44:1)
  }
}
// Brief, noisy electrical leaders bridge the thinning gap before contact.
function arcs(root){
  const pos=new T.BufferAttribute(new Float32Array(6*19*3),3)
  const g=new T.BufferGeometry()
  g.setAttribute('position',pos)
  const m=new T.LineBasicMaterial({transparent:true,blending:T.AdditiveBlending,color:0xffb346})
  const obj=new T.LineSegments(g,m)
  obj.frustumCulled=false;root.add(obj)
  return age=>{
    obj.visible=age>-.87&&age<.085
    if(!obj.visible)return
    const s=Math.floor(age*18),d=span(age)-R+.37
    m.opacity=ease(age,-.89,-.25)
    let k=0
    for(let j=0;j<3;j++){
      for(let h=0;h<=19;h++){
        const u=h/19
        const x=d*(2*u-1),y=.94*Math.sin(s*23+j*19)+.14*Math.cos(7*s+h*34+j),z=.72*Math.sin(s+j+u)+.17*Math.sin(h*42+j)
        pos.setXYZ(k++,x,y,z)
        if(h>0&&h<19)pos.setXYZ(k++,x,y,z)
      }
    }
    pos.needsUpdate=true
  }
}
export function eruption(stage){
  const root=group(stage)
  const jets=[plume(root,430,false),plume(root,106,true),shockwave(root,0,.217),shockwave(root,.258,-.13),arcs(root)]
  const light=new T.PointLight(0xff7925,0,16,1.7)
  root.add(light)
  const texture=canvasTexture(256,256,g=>{
    const glow=g.createRadialGradient(128,128,0,128,128,128)
    for(const [p,a] of [[0,1],[.065,.9],[.18,.53],[.37,.19],[.62,.052],[1,0]])glow.addColorStop(p,'rgba(255,255,255,'+a+')')
    g.fillStyle=glow;g.fillRect(0,0,256,256)
  })
  function fire(){
    const m=new T.SpriteMaterial({map:texture,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
    const obj=new T.Sprite(m);root.add(obj)
    return obj
  }
  const jet=fire(),halo=fire()
  const wisps=Array.from({length:76},()=>({obj:fire(),a:rand()*tau,b:rand()-.5,r:rand(),life:.69+rand()*1.96,birth:rand()**2*1.09}))
  const x=V(1,0,0),toward=V(0,.337,.941),local=V()
  return (age,axis)=>{
    root.quaternion.setFromUnitVectors(x,axis)
    local.copy(toward).applyQuaternion(root.quaternion.clone().invert())
    const peak=ease(age,-.07,.045)*(1-ease(age,.07,.42))
    const start=ease(age,-1.34,-.018)
    const power=start*(1-ease(age,.127,2.76))
    const pulse=power*(1+.084*Math.sin(age*21)+.048*Math.sin(age*34))
    light.position.copy(local).multiplyScalar(1+start*1.31)
    light.intensity=pulse*45+peak*128
    for(const run of jets)run(age)
    for(const {obj,a,b,r,life,birth} of wisps){
      const t=(age-birth)/life
      obj.visible=t>0&&t<1
      if(!obj.visible)continue
      const d=(.61+(.62+r*.38)*Math.sqrt(t)*6.76)
      obj.position.set(b*d*.42,Math.cos(a)*d,Math.sin(a)*d)
      obj.scale.setScalar((2.9+2*r)*(1-t*.6))
      obj.material.color.setRGB(1.81,.15+.82*(1-t)**4,.035)
      obj.material.opacity=(1-t)**1.24*.91
    }
    // Camera-side edge of the expanding contact patch, in the collision plane.
    const at=Math.sqrt(Math.max(0,R**2-span(age)**2))
    jet.position.copy(local).multiplyScalar(.55+at)
    jet.scale.setScalar(.8+start*3.46+peak*5.77)
    jet.material.color.setRGB(3.2,1.19,.34)
    jet.material.opacity=pulse+peak*.93
    halo.position.copy(local).multiplyScalar(1.15+at)
    halo.scale.setScalar(10+peak*7)
    halo.material.color.setRGB(1.61,.36,.036)
    halo.material.opacity=.63*pulse+peak*.67
  }
}
