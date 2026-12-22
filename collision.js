import * as T from 'three'
import {planetTags} from 'tags'
import {crust,currentTime} from 'crust'
import {group} from 'kit'
import {isolated} from 'studio'
import {direction,span,ease,V} from 'orbit'
import {skies,atmosphere,mantle} from 'orbitsky'
import {eruption} from 'eruption'

export function planet(stage,i){
  const root=group(stage)
  const molten=mantle(root)
  const {plates,palette}=crust(root,i)
  const air=atmosphere(root,palette[6])
  const axisLocal=V(),motion=V(),inv=new T.Quaternion()
  function update(age,side,track,missed,clock){
    root.visible=true
    const shock=ease(age,.01,.43),after=ease(age,.58,4.35)
    const shatter=missed?after:0
    const roll=side===1?-.41:.84
    root.position.copy(track).multiplyScalar(side*(span(age)+(missed?0:.52*shock)))
    root.rotation.set(.284+.17*track.y+.26*shatter,
      -side*.22+.151*Math.min(.16,age)+side*(.057*shock+.34*after),
      -side*(.122+.063*shock+.38*shatter)+roll*track.y,'ZXY')
    // The fault propagation direction is determined at contact, in body space.
    inv.setFromEuler(new T.Euler(.284+.17*track.y,-side*.22,
      -side*.122+roll*track.y,'ZXY')).invert()
    axisLocal.copy(track).multiplyScalar(-side).applyQuaternion(inv)
    const strength=missed?1:0
    const breakTime=Math.max(0,age-1.47)
    const expansion=breakTime*(.29+.25*breakTime)
    const glow=1-ease(age,1.42,3.73)
    air(clock,1-strength*ease(age,.41,1.94),missed?0:ease(age,-.79,-.16)*(1-.79*after))
    molten(age,missed,glow)
    for(const b of plates){
      const front=b.dir.dot(axisLocal)
      const touched=age-.035-(1-front)*.557-b.seed*.116
      const crack=ease(touched,0,.84)*strength
      const blast=expansion*strength*(.512+.72*(front+.62)+b.mass*1.91)
      const lift=crack*(.084+.284*b.mass)+blast
      const spin=crack*(.051+b.seed*.126)+blast*.48
      b.veins.visible=crack>0
      b.shell.position.copy(b.center).addScaledVector(b.dir,lift)
      b.shell.scale.setScalar(1-.067*crack-shatter*(.29+.45*b.mass))
      if(blast>0){
        // Deflect material near the impact through the equatorial ejecta sheet.
        motion.copy(b.dir).addScaledVector(axisLocal,-front)
        b.shell.position.addScaledVector(motion,blast*.57)
        b.shell.position.addScaledVector(axisLocal,-blast*front*.75)
        b.shell.position.addScaledVector(b.spin,.59*blast)
      }
      b.shell.quaternion.setFromAxisAngle(b.spin,spin)
    }
  }
  return {root,update}
}

export function collision(stage,camera){
  const labels=planetTags(camera)
  const planets=new Map()
  isolated(1467,()=>skies(stage))
  const blast=isolated(15823,()=>eruption(stage))
  return (time,age,pair,loss,aspect)=>{
    const axis=direction(aspect)
    currentTime(time)
    for(const {root} of planets.values())root.visible=false
    pair.forEach((i,j)=>{
      if(!planets.has(i))planets.set(i,isolated(3981+i*533,()=>planet(stage,i)))
      planets.get(i).update(age,j?1:-1,axis,loss.includes(i),time)
    })
    blast(age,axis)
    labels(pair,pair.map(i=>planets.get(i).root.position),age,loss)
  }
}
