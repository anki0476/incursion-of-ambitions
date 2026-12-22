import * as T from 'three'
import {mat} from 'kit'
import {pi,tau,pick,random as rand,flower,plant} from 'studio'

const umber=mat(0x934c29), sugar=mat(0xc2783d), deep=mat(0x6b4328)
const palm=[0x638d28,0x85ac2b,0xb4c831,0xcdcf39,0x86aa26,0x548326].map(color=>mat(color,{side:T.DoubleSide}))
const shades=[0x397737,0x558c22,0x7ea926,0x9bc535,0xd0d839].map(c=>mat(c))
const fruit=mat(0xef9621)
const shell=mat(0xffecac)
function leaf(bow,fall,notches){
  const coords=[],index=[]
  const steps=18
  for(let i=0;i<=steps;i++){
    const t=i/steps,w=Math.pow(Math.sin(t*pi),.72)*(.214+.052*t)
    for(let j=-2;j<=2;j++){
      const side=j/2
      const slit=notches&&((j===2&&(i===10||i===14))||(j===-2&&(i===8||i===13)))
      const x=w*side*(slit?.59:1)
      coords.push(x+.09*t*t,4*bow*t*(1-t)+fall*t-.47*Math.abs(x),t+Math.abs(x)*.26-(slit?.052:0))
      const k=i*5+j+2
      if(i<steps&&j!==2)index.push(k,k+5,k+1,k+1,k+5,k+6)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(index);g.computeVertexNormals()
  return g
}
const blades=[leaf(.31,-.433,true),leaf(.34,-.196,true),leaf(.36,.127,false),leaf(.35,.44,false)]
export function palmTree(W,x,y,z,s=1,angle=0,lean=.85){
  const t=W.at(x,y,z,angle,s)
  // A continuous bent bole under a tapered series of leaf scars.
  const path=u=>[lean*(u*u*1.65-u*.65),2.854*u,.13*Math.sin(u*pi)]
  const curve=new T.CatmullRomCurve3(Array.from({length:10},(_,i)=>new T.Vector3(...path(i/9))))
  t.add(new T.TubeGeometry(curve,18,.143,9,false),umber)
  for(let i=0;i<15;i++){
    const u=i/15,r=.149+.078*(1-u)**2
    const [a,b,c]=path(u+.032)
    const rz=-Math.atan(lean*(3.3*u-.65)/2.854)
    t.cyl(r+.018,r,.23,i%3===1?mat(0xac6236):umber,a,b,c,{rz,n:10})
    t.cyl(r+.018,r+.016,.028,i%3?sugar:deep,...path(u+.06),{rz,n:10})
  }
  const crown=t.at(lean,2.83,0)
  for(let i=0;i<11;i++){
    const k=i<4?0:i<7?1:i<10?2:3
    const L=(k===3?1.44:2.07)*(.87+rand()*.28)
    const fan=crown.at(0,.037*i,0,i*2.4+.34*rand(),L)
    const hue=k===0?pick([0,5,4]):k===1?pick([1,4]):pick([1,2,3])
    fan.add(blades[k],palm[hue],0,0,0,{rz:(rand()-.5)*.61,sx:.83+rand()*.26})
  }
  for(let k=0;k<5;k++)crown.blob(.164,k%2?fruit:deep,.214*Math.cos(k*2.4),-.096+rand()*.155,.222*Math.sin(k*2.4),{sy:1.23,detail:2})
  plant(t,0,.06,0,.581,10)
}

export function bush(c,x,y,z,s=1,k=0){
  const b=c.at(x,y,z,rand()*6,s)
  b.blob(.61,shades[0],0,.226,0,{sy:.66})
  for(let i=0;i<13;i++){
    const a=i*2.4,u=.46*(1-i/17),h=.18+i*.044
    const px=Math.cos(a)*u,pz=Math.sin(a)*u
    b.blob(.26+rand()*.141,shades[Math.min(3,Math.floor(h*4.164+rand()*.85))],px,h,pz,{sy:.83,detail:1})
    for(let j=0;j<4;j++){
      const t=j*pi/2+a
      b.blob(.092+rand()*.038,pick(shades.slice(2)),px+.26*Math.cos(t),h+.186,pz+.26*Math.sin(t),{rz:-Math.cos(t)*.74,sy:1.33,sz:.75,detail:0})
    }
    if(k&&i%3===1) flower(b,px+Math.cos(a)*.263,h+.261,pz+Math.sin(a)*.263,.103,k+i%2)
  }
}
export function creeper(c,x,y,z,length){
  const n=Math.ceil(length/.111)
  const seed=rand()*pi
  for(let j=0;j<n;j++){
    const s=(j%2?1:-1),r=.143*(1-.53*j/n)
    const dx=.13*Math.sin(seed+j*.32)+s*r*.58
    c.blob(r,shades[(j+1)%4],x+dx,y-j*.107,z+.022*Math.sin(j),{rz:s*.69,sy:1.35,sz:.5})
    if(j===3&&rand()<.61)flower(c,x+dx,y-.336,z+.085,.096,3)
  }
}
export function grove(c,x,y,z,s=1){
  const g=c.at(x,y,z,rand()*pi,s)
  g.cyl(.087,.184,1.69,deep,0,.735,0,{n:9})
  for(let i=0;i<6;i++){
    const a=i*2.4,h=i<4?1.54+rand()*.25:2.16,r=i<4?.577:.161
    const v=Math.cos(a)*r,w=Math.sin(a)*r
    g.rod([0,.83,0],[v,h,w],.083,umber)
    bush(g,v,h-.194,w,.998,i%3===1?3:0)
  }
}
export function lawnTuft(c,x,y,z,s=.23){
  const color=pick(shades.slice(2))
  for(let i=0;i<6;i++){
    const a=i*2.4
    c.cone(s*.227,s*(.57+rand()*.79),color,x+s*.42*Math.cos(a),y+s*.236,z+s*.42*Math.sin(a),{n:5,rz:-Math.cos(a)*.64,rx:Math.sin(a)*.64})
  }
}
export function lily(c,x,z,s=1,bloom=false){
  const g=c.at(x,.049,z,rand()*6,s)
  g.add(new T.CylinderGeometry(.34,.32,.055,14,1,false,0,5.71),pick(shades.slice(1)))
  if(bloom){
    for(let j=0;j<7;j++) g.at(0,0,0,j*2.4).blob(.09,mat(j%2?0xf091ae:0xffcad8),0,.14,.107,{rx:.85,sy:1.75,sx:.71})
    g.blob(.081,shell,0,.19,0)
  }
}

