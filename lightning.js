import * as T from 'three'
import {group,canvasTexture} from 'kit'
import {zap} from 'zap'

const {sin,cos,PI,max,min,pow}=Math
const TAU=PI*2
const smooth=T.MathUtils.smoothstep
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const crossing=.76, landing=1.54
// Separate the two strikes by a short dark beat. No wall-clock CSS timers.
export function phase(t){
  const arrival=t>=crossing
  const u=arrival?landing-t:t
  const charge=smooth(u,.035,.396)
  const strike=smooth(u,.335,.451)*(1-smooth(u,.488,.651))
  const shell=smooth(u,.18,.43)*(1-smooth(u,.49,.692))
  const lift=smooth(u,.136,.489)
  const cut=smooth(u,.595,.749)
  return {t,arrival,u,charge,strike,shell,lift,cut,
    focus:smooth(u,0,.453),show:u<.511,lit:u>=.322&&u<.511}
}

// Tapered ribbons with one white core, blue penumbra and soft violet fringe.
// The polylines live in world space. The camera only orients the ribbon width.
function electricity(parent){
  const capacity=12288,geom=new T.BufferGeometry()
  const positions=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
  const attributes=new T.BufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage)
  const faces=new Uint16Array(capacity*3)
  geom.setAttribute('position',positions)
  geom.setAttribute('uv',attributes)
  geom.setIndex(new T.BufferAttribute(faces,1).setUsage(T.DynamicDrawUsage))
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 power;
      void main(){
        power=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 power;
      void main(){
        float f=abs(power.x);
        float core=1.-smoothstep(.058,.185,f);
        float glow=exp(-f*4.4)*(1.-f);
        vec3 c=vec3(2.95,4.6,5.)*core+vec3(.083,.87,4.9)*glow
              +vec3(.25,.058,.67)*pow(1.-f,2.);
        gl_FragColor=vec4(c,power.y);
      }`
  })
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;mesh.renderOrder=11
  parent.add(mesh)
  let cursor=0,count=0,seed=0
  const eye=v(),normal=v()
  const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const signed=()=>rand()*2-1
  function line(points,width,energy,taper=true){
    if(energy<=.002||points.length<2||cursor+points.length*2>capacity)return
    for(let j=0;j<points.length;j++){
      const p=points[j],f=j/(points.length-1)
      normal.subVectors(points[min(j+1,points.length-1)],points[max(j-1,0)]).cross(eye).normalize()
      const w=width*(taper?.1+.9*pow(sin(PI*f),.45):1)*(.85+rand()*.35)
      normal.multiplyScalar(w)
      positions.setXYZ(cursor,p.x-normal.x,p.y-normal.y,p.z-normal.z)
      positions.setXYZ(cursor+1,p.x+normal.x,p.y+normal.y,p.z+normal.z)
      attributes.setXY(cursor,-1,energy);attributes.setXY(cursor+1,1,energy)
      if(j){
        faces[count++]=cursor-2;faces[count++]=cursor-1;faces[count++]=cursor
        faces[count++]=cursor;faces[count++]=cursor-1;faces[count++]=cursor+1
      }
      cursor+=2
    }
  }
  function bolt(a,b,w,power,noise,n=13,forks=0){
    if(power<.002)return
    const points=[a]
    const offset=v(signed(),signed(),signed()).multiplyScalar(noise)
    for(let j=1;j<n;j++){
      const f=j/n
      const q=a.clone().lerp(b,f).addScaledVector(offset,sin(PI*f))
      q.addScaledVector(v(signed(),signed(),signed()),noise*(.38+.42*rand()))
      points.push(q)
    }
    points.push(b)
    line(points,w,power)
    for(let i=0;i<forks;i++){
      const start=points[2+Math.floor(rand()*(n-3))]
      const end=start.clone().lerp(b,.22+rand()*.45).addScaledVector(v(signed(),signed(),signed()),noise*2.8)
      bolt(start,end,w*.43,power*.72,noise*.47,7)
    }
  }
  function paint(q,view){
    cursor=count=0;eye.copy(view)
    const {t,arrival,u,charge,strike,shell,lift}=q
    // New strokes on twos, with a continuous envelope between drawings.
    seed=9139+Math.floor(t*15)*23431
    const y=.704+lift*.26
    const live=charge*(1-smooth(u,.48,.644))
    // Break the figure into a handful of scribbled bands before the strike.
    for(let j=0;j<7;j++){
      const a=j*2.4+t*6.3,r=.24+.15*rand()
      const pt=angle=>v(r*cos(angle),y+(j-3)*.175,r*sin(angle))
      bolt(pt(a),pt(a+2.12),.061,live*.85,.091,9,1)
    }
    // An uneven globe of open arcs, rotating on different inclined planes.
    for(let band=0;band<8;band++){
      const pts=[],start=band*1.4+(band%2?1:-1)*t*7.46
      const r=(.41+.72*shell)*(.93+.09*cos(band*9.1))
      const tilt=new T.Euler(band*1.141+.83*t,band*2.14,-.412+band*.858)
      for(let j=0;j<=32;j++){
        const a=start+j*.119,rad=r+.057*signed()
        const p=v(cos(a)*rad,sin(a)*rad,signed()*.052).applyEuler(tilt)
        p.y+=y;pts.push(p)
      }
      line(pts,band%3?.068:.123,shell*(.44+.43*rand()))
      if(band%2===0)bolt(pts[18],pts[18].clone().multiplyScalar(1.38),.048,shell*.77,.124,6)
    }
    // The strike connects sky, body, and floor. Secondary branches drain into
    // several nearby ground contacts, leaving the player silhouette readable.
    const apex=v(0,y+.55,0)
    bolt(v(arrival?.62:-.69,7.4,.42),apex,.266,strike,.41,26,5)
    bolt(v(-.219,5.42,.38),apex,.089,strike*.74,.319,21,3)
    for(let j=0;j<6;j++){
      const a=TAU*j/6+t*2.23,r=.61+rand()*.86
      const b=v(r*cos(a),.067,r*sin(a))
      bolt(v(.32*cos(a),y+.32*signed(),.32*sin(a)),b,.107,strike*.855,.164,10,1)
    }
    // Leave a thin filament on the dark cut to carry the eye across the map switch.
    if(q.cut>0){
      const anchor=v(0,.1,0),reach=v(.32,6.7,-.6)
      bolt(anchor,reach,.129,q.cut,.258,32,4)
      bolt(anchor,v(-.47,3.7,.12),.054,q.cut*.55,.242,21,2)
    }
    const burst=arrival?t-(crossing+.202):t-.46
    const flare=smooth(burst,-.074,.025)*(1-smooth(burst,.032,.319))
    for(let j=0;j<16;j++){
      const a=j*2.4,r=.99+rand()*.71+burst*2.75
      bolt(v(.39*cos(a),.07,.39*sin(a)),v(r*cos(a),.088,r*sin(a)),.078,flare,.078,10,1)
    }
    geom.setDrawRange(0,count)
    positions.needsUpdate=attributes.needsUpdate=geom.index.needsUpdate=true
  }
  return paint
}

// The flash is local. Dust and small glowing chips follow short ballistic paths.
function discharge(parent){
  const map=canvasTexture(128,128,g=>{
    const r=g.createRadialGradient(64,64,0,64,64,64)
    for(const [u,a] of [[0,1],[.12,.71],[.38,.256],[.62,.072],[1,0]])r.addColorStop(u,'rgba(255,255,255,'+a+')')
    g.fillStyle=r;g.fillRect(0,0,128,128)
  })
  const halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  halo.scale.setScalar(4.8);parent.add(halo)
  const pool=new T.Mesh(new T.PlaneGeometry(5.76,5.76),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0x65ddff}))
  pool.rotation.x=-PI*.5;pool.position.y=.042;parent.add(pool)
  const chips=new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({color:new T.Color(1.35,3.2,6.2)}),76)
  const ash=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xb3d6ff,transparent:true,depthWrite:false}),36)
  chips.frustumCulled=ash.frustumCulled=false
  parent.add(chips,ash)
  const pose=new T.Object3D()
  const samples=Array.from({length:76},(_,j)=>({
    a:j*2.4,speed:2.78+2.35*sin(j*86.25),vy:1.42+1.28*cos(j*92.516),delay:.043*(1+sin(j*13.46))
  }))
  return q=>{
    const {strike,shell,arrival,t,u}=q
    const charge=smooth(u,.002,.329)*(1-smooth(u,.46,.71))
    halo.position.y=.865
    halo.material.color.setRGB(.191,.59,2.32)
    halo.material.opacity=.47*charge+.3*strike
    pool.material.opacity=charge*.52+strike*.85
    const age=t-(arrival?crossing+.24:.476)
    const a=1-smooth(age,.071,.382)
    ash.material.opacity=a*.34
    for(let j=0;j<samples.length;j++){
      const {speed,vy,delay,a:angle}=samples[j]
      const d=age-delay
      const dir=cos(angle),side=sin(angle)
      const spread=.13+max(d,0)*(speed+1.7)
      const y=d*vy*2.35-9.8*d*d
      const heat=smooth(d,-.018,.042)*(1-smooth(d,.077,.396))
      const spray=.024*heat
      if(d>0){
        pose.position.set(spread*dir,.09+max(0,y),spread*side)
        pose.quaternion.setFromUnitVectors(v(0,1,0),v(dir*speed,vy*2.35-19.6*d,side*speed).normalize())
        pose.scale.set(spray,.17*heat,spray)
      }else{
        const orbit=angle+t*5.75,dist=.64+speed*.224-.27*shell
        const size=.021*shell*(.45+vy*.39)
        pose.position.set(cos(orbit)*dist,.08+((j*.775+t*1.44)%2.18),sin(orbit)*dist)
        pose.rotation.set(0,-orbit,0);pose.scale.set(size,size*2.9,size)
      }
      pose.updateMatrix();chips.setMatrixAt(j,pose.matrix)
      if(j<36){
        const r=.235+max(d,0)*(2.75+speed*.57)
        const size=.14*smooth(d,-.01,.092)*a*(1+vy*.57)
        pose.position.set(dir*r,.046+max(d,0)*vy*.53,side*r)
        pose.rotation.set(-d*2,angle,d*3)
        pose.scale.set(size*1.4,size,size)
        pose.updateMatrix();ash.setMatrixAt(j,pose.matrix)
      }
    }
    chips.instanceMatrix.needsUpdate=ash.instanceMatrix.needsUpdate=true
  }
}

export function lightning(world,camera,hero,view){
  const fx=group(world)
  fx.visible=false
  const bolts=electricity(fx),scatter=discharge(fx)
  const target=v(),eye=v(),rotation=new T.Quaternion()
  const electricityAt=new T.Vector4()
  let first=false,second=false,charging=false
  return {
    reset(){
      fx.visible=false
      world.userData.jump=null
      first=second=charging=false
    },
    draw(q,audio,render){
      if(!charging){zap(audio,'charge');charging=true}
      if(!first&&q.t>=.35){zap(audio,'out');first=true}
      if(!second&&q.t>=.908){zap(audio,'in');second=true}
      fx.visible=true
      fx.position.copy(hero.root.position)
      target.copy(fx.position);target.y+=.89
      const fov=camera.fov
      const distance=camera.position.distanceTo(target)
      const shift=q.focus
      rotation.copy(camera.quaternion)
      camera.lookAt(target);camera.quaternion.slerp(rotation,1-shift)
      // Match the framing across a change of planet, including from the map camera.
      const half=max(2.55,1.95/camera.aspect)
      const tangent=Math.tan(fov*PI/360)
      camera.fov=360/PI*Math.atan(T.MathUtils.lerp(tangent,min(tangent,half/distance),shift))
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      view.reveal(target,shift)
      eye.subVectors(camera.position,target).normalize()
      bolts(q,eye);scatter(q)
      world.userData.jump={center:electricityAt.set(target.x,target.y,target.z,q.focus),
        flash:q.strike,cut:q.cut}
      render(world,distance)
      camera.fov=fov;camera.quaternion.copy(rotation)
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      view.restore()
    }
  }
}
