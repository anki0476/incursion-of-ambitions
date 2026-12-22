// The actual player, two orbital bodies, and a compact assembly of campus models.
// Camera space is kept separate from the playable maps and their collisions.
import * as T from 'three'
import {group,canvasTexture} from 'kit'
import {planet} from 'collision'
import {currentTime} from 'crust'
import {skies} from 'orbitsky'
import {radius,V} from 'orbit'
import {traveler} from 'traveler'
import {library,clockTower,section,hall} from 'stone'
import {tree} from 'quad'
import {isolated,random as rand,pick,flower,plant} from 'studio'

function ridge(c){
  const rock=[0x463849,0x6b5152,0x514257,0x38354b]
  for(let x=-4.2;x<.88;x+=.394){
    for(let z=-.49;z<1.8;z+=.49){
      const y=-.529-.056*Math.cos(x*5+z*2)
      c.blob(.57+rand()*.12,pick(rock),x,y,z,{sy:.802,ry:rand()*3,detail:0})
    }
  }
  c.blob(1.28,0x706067,-.319,-.367,0,{sy:.298,sz:.879})
  for(let j=0;j<145;j++){
    const x=rand()*4.45-3.68,z=rand()*1.94-.665
    if(x>-.54&&z<1)continue
    plant(c,x,-.085,z,.185+rand()*.49,7)
    if(rand()<.36)flower(c,x,.066+rand()*.142,z,.053+rand()*.039,pick([2,3,4]))
  }
  tree(c.at(0,-.316,0),-2.74,-.14,2.13,true)
  tree(c.at(0,-.58,0),-2.11,-.55,1.18,true)
}
function college(c){
  library(c.at(.465,0,1,.27,.86))
  clockTower(c.at(-3.8,0,-1,.37,1.12))
  hall(c.at(-8,0,-1.5,.15,.81),6,3.43,3.8,0x944f42)
  hall(c.at(7.18,0,-.52,-.38,.69),6,3.43,3.8,0x814235)
  for(let k=0;k<36;k++){
    const x=rand()*24-13,z=rand()*7+3.42
    tree(c.at(0,-1.04,0),x,z,.51+rand()*.939,k%4===0)
  }
  for(let j=0;j<31;j++)c.blob(2.23+rand()*1.46,0x344560,(j-15)*1.67,-2.715,2+rand()*5,{sy:.79})
}
function shine(stage){
  const map=canvasTexture(256,256,g=>{
    const r=g.createRadialGradient(128,128,0,128,128,128)
    for(const [p,a] of [[0,1],[.062,.948],[.182,.375],[.45,.097],[1,0]])r.addColorStop(p,'rgba(255,255,255,'+a+')')
    g.fillStyle=r;g.fillRect(0,0,256,256)
  })
  return [[.39,.39,0],[1.1,.009,.48],[.71,.014,-.78],[.034,.52,.07]].map(([x,y,r])=>{
    const m=new T.SpriteMaterial({map,color:new T.Color(3.9,1.43,.397),blending:T.AdditiveBlending,transparent:true,depthWrite:false,rotation:r})
    const ray=new T.Sprite(m);stage.add(ray)
    return {ray,x,y}
  })
}
export function vista(stage){
  const avatar=traveler(stage)
  const stone=section(stage,ridge,'campus')
  const campus=section(stage,college,'campus')
  const bodies=[6,4].map(i=>isolated(3981+i*533,()=>planet(stage,i)))
  isolated(1467,()=>skies(stage,true))
  const rays=shine(stage)
  const edge=new T.DirectionalLight(0xffb361,2.65)
  edge.position.set(-2,4,-5);stage.add(edge)
  const rim=new T.PointLight(0xffae55,5.43,6.5)
  stage.add(rim)
  const hills=section(stage,c=>{
    for(let row=0;row<3;row++){
      for(let x=-52;x<=52;x+=3.2){
        const r=4.26+rand()*4
        c.blob(r,[0x343657,0x262b46,0x14243e][row],x,-11.4-row*1.2+rand()*1.82,-29+row*6,{sy:.66+rand()*.23,sz:.348,detail:1})
      }
    }
  })
  const dust=[]
  for(let j=0;j<156;j++)dust.push(rand()*13-8,rand()**2*3.49-.11,rand()*5-3.6)
  const g=new T.BufferGeometry()
  const dots=new T.Float32BufferAttribute(dust,3)
  g.setAttribute('position',dots)
  const sparks=new T.Points(g,new T.PointsMaterial({color:new T.Color(3.,1.14,.22),size:.026,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  stage.add(sparks)
  const aim=V(1,0,0)
  return (t,camera)=>{
    const aspect=camera.aspect,narrow=aspect<.92
    const fov=43,depth=6.56
    const slope=2*Math.tan(fov*Math.PI/360)
    const field=slope*depth
    camera.position.set(0,field*(narrow?.418:.383),depth)
    camera.rotation.set(0,0,0)
    camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
    const cx=(narrow?-.186:-.242)*field*aspect
    stone.position.x=cx
    avatar.tableau(cx,t,narrow?.809:1.02)
    rim.position.set(cx-.69,1.56,-1.93)
    campus.position.set((narrow?.131:Math.max(-.037,.166-.147*aspect))*slope*22,narrow?-5.26:-5.88,-15.58)
    campus.scale.setScalar(narrow?.53:.829)
    hills.position.y=narrow?-1.82:0
    const x=(narrow?-.296:-.241-Math.min(.038,Math.max(0,(1.7-aspect)*.1)))*aspect
    const y=narrow?-.077:.185
    const z=50
    const h=slope*z
    const scale=narrow?Math.min(.661,aspect*1.15):Math.min(1,aspect*.603)
    const a=narrow?.406:.493
    const spacing=[.305,.256]
    currentTime(t*.76)
    bodies.forEach((p,j)=>{
      p.update(-1.2,j?1:-1,aim,false,t)
      const r=spacing[j]*scale
      const side=j?1:-1
      p.root.position.set(h*(x+side*Math.cos(a)*r),camera.position.y+h*(y+side*Math.sin(a)*r),depth-z)
      p.root.scale.setScalar(h*r/radius)
      p.root.rotation.set(.31+j*.41,t*(j?.014:-.019)+j*1.84+.72,j?.35:-.41)
    })
    for(const {ray,x:rx,y:ry} of rays){
      const d=32,sz=d*slope*scale*(1+.058*Math.sin(2.2*t))
      ray.position.set(x*d*slope,camera.position.y+y*d*slope,depth-d)
      ray.scale.set(rx*sz,ry*sz,1)
    }
    for(let j=0;j<dots.count;j++){
      dots.setX(j,dust[j*3]+.33*Math.cos(t*.31+j*3.5)+cx)
      dots.setY(j,dust[j*3+1]+.194*Math.sin(t*.571+j))
    }
    dots.needsUpdate=true
  }
}
