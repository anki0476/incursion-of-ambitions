import * as T from 'three'
import {Batch,Ctx,group} from 'kit'
import {orbitalViews,approach,aftermath,frame} from 'orbit'
import {lens} from 'lens'
import {reseed} from 'studio'
import {settings,build} from 'scene'

const $=s=>document.querySelector(s)
document.title=settings.title
const query=new URLSearchParams(location.search)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.appendChild(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
const camera=new T.PerspectiveCamera(30,1,settings.near??.16,settings.far??260)
const orbit=new T.OrbitControls(camera,renderer.domElement)
orbit.enableDamping=true
orbit.dampingFactor=.105
orbit.rotateSpeed=.53
orbit.minDistance=settings.minDistance??.9
orbit.maxDistance=settings.maxDistance??78
orbit.minPolarAngle=.055
orbit.maxPolarAngle=Math.PI*(settings.maxPolar??.478)
const world=new T.Scene(),root=group(world)
const render=lens(renderer,camera)
const sun=new T.DirectionalLight()
const ambient=new T.HemisphereLight(),bounce=new T.DirectionalLight(),rim=new T.DirectionalLight()
sun.castShadow=true
sun.shadow.mapSize.setScalar(settings.shadowSize??2048)
const span=settings.shadowRadius??16
const center=new T.Vector3(...(settings.center??[0,0,0]))
sun.target.position.copy(center)
sun.position.set(...(settings.sun??[15.48,17.86,-3.36])).normalize().multiplyScalar(span*1.62).add(center)
Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:span*3.5})
sun.shadow.bias=-.0002
sun.shadow.normalBias=.024*span/16
sun.shadow.radius=4.3
bounce.position.set(...(settings.fill??[.37,1.6,5]))
rim.position.set(...(settings.rim??[-3,2,-4]))
world.add(sun,sun.target,ambient,bounce,rim)
world.background=new T.Color()
if(settings.fog!==false)world.fog=new T.Fog(0xaeedf2,...(settings.fog??[65,120]))

const day={sky:0xaeedf2,key:0xffd798,power:3.82,upper:0xcde3ff,lower:0xe8ac9e,ambient:1.354,
  fill:0xbce6ff,bounce:1.144,rim:0xffc194,edge:.671,...settings.day}
const night={sky:0x192e55,key:0xa2c8ff,power:.65,upper:0x6e8edb,lower:0x674686,ambient:1.02,
  fill:0xbce6ff,bounce:.507,rim:0x9e89fb,edge:.321,...settings.night}
const temp=new T.Color()
const batch=new Batch()
reseed(settings.seed)
const art=build({c:new Ctx(batch),root,world,camera,renderer,sun})??{}
batch.flush(root)
function light(k){
  const evening=art.night?.()||night
  const blend=(out,key)=>out.set(day[key]).lerp(temp.set(evening[key]),k)
  const intensity=key=>T.MathUtils.lerp(day[key],evening[key],k)
  blend(world.background,'sky')
  world.fog?.color.copy(world.background)
  blend(sun.color,'key'); sun.intensity=intensity('power')
  blend(ambient.color,'upper');blend(ambient.groundColor,'lower');ambient.intensity=intensity('ambient')
  blend(bounce.color,'fill');bounce.intensity=intensity('bounce')
  blend(rim.color,'rim');rim.intensity=intensity('edge')
  art.lighting?.(k)
}
let dark=query.has('night')||(!query.has('day')&&!!settings.startNight)
let blend=Number(dark),dirty=true
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches||query.has('still')
let flight=null, elapsed=Number(query.get('time')??2.5),last,shadow=-1,first=true
if(!Number.isFinite(elapsed))elapsed=2.5
light(blend)
function buttons(){
  $('#night').setAttribute('aria-pressed',String(dark))
  $('#motion').setAttribute('aria-pressed',String(paused))
  $('#motion').textContent=paused?'▶':'Ⅱ'
}
buttons()
const views=[...settings.dormViews,...settings.artistViews,...settings.sportViews,...settings.labViews,...settings.arenaViews,...settings.foodViews,...settings.views]
const firstOrbit=views.length
views.push(...orbitalViews)
if(!views?.length)throw Error('Declare at least one camera in settings.views.')
let index=T.MathUtils.clamp(Math.floor(Number(query.get('shot'))||0),0,views.length-1)
if(!window.playMode&&!query.has('shot')){
  index=firstOrbit
  if(!query.has('time'))elapsed=paused?approach+.55:0
}
const setFlight=p=>{
  const f=flight,u=p*p*(3-2*p)
  camera.position.lerpVectors(f.eye,f.to,u)
  orbit.target.lerpVectors(f.aim,f.at,u)
  camera.fov=T.MathUtils.lerp(f.fov,f.angle,u)
  camera.updateProjectionMatrix()
  if(p===1)flight=null
}
function go(n,snap=false){
  dirty=true
  const previous=views[index]
  index=(n+views.length)%views.length
  const v=views[index],vertical=camera.aspect<.94&&v.portrait
  const space=v.scene==='impact'
  orbit.maxPolarAngle=space?Math.PI-.001:Math.PI*(settings.maxPolar??.478)
  if(space!== (previous?.scene==='impact'))snap=true
  art.show(v.scene||(v.room?'room':'campus'))
  renderer.shadowMap.needsUpdate=true
  light(blend)
  if(v.room)world.background.set(0x272641)
  const [wideEye,wideAim,wideFov]=frame(camera.aspect,0)
  const [eye,aim,angle=26,minAspect=vertical ? .72 : 1.29]=vertical||v.camera||[wideEye.toArray(),wideAim.toArray(),wideFov,.01]
  const framing=Math.max(1,minAspect/camera.aspect)
  if(!eye||!aim||![...eye,...aim,angle,minAspect].every(Number.isFinite))throw Error('Check camera '+index)
  const scale=Math.min(1.35,framing)
  if(world.fog){
    world.fog.near=settings.fog[0]*scale
    world.fog.far=settings.fog[1]*scale
  }
  const at=new T.Vector3(...aim)
  const to=new T.Vector3(...eye).sub(at).multiplyScalar(scale).add(at)
  flight={eye:camera.position.clone(),aim:orbit.target.clone(),fov:camera.fov,start:performance.now(),
    to,at,angle:Math.min(88,360/Math.PI*Math.atan(Math.tan(angle*Math.PI/360)*framing/scale))}
  $('#shot').textContent=v.name
  $('#prev').hidden=$('#next').hidden=views.length===1
  if(snap||paused)setFlight(1)
}
function resize(){
  camera.aspect=innerWidth/innerHeight
  const cap=settings.pixelBudget??3100000
  renderer.setPixelRatio(Math.min(2,Math.max(1.32,devicePixelRatio),Math.sqrt(cap/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  go(index,true)
}
if(!window.playMode)window.addEventListener('resize',resize)
orbit.addEventListener('change',()=>{dirty=true})
orbit.addEventListener('start',()=>{flight=null})
resize()
function hide(){$('nav').hidden=!$('nav').hidden}
$('#prev').onclick=()=>go(index-1)
$('#next').onclick=()=>go(index+1)
$('#shot').onclick=()=>go(index)
$('#night').onclick=()=>{dark=!dark;buttons();dirty=true}
$('#motion').hidden=!art.update
$('#motion').onclick=()=>{paused=!paused;buttons();dirty=true}
$('#hide').onclick=hide
window.addEventListener('keydown',e=>{
  if(window.playMode)return
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='arrowleft')go(index-1)
  if(k==='arrowright')go(index+1)
  if(k==='n')$('#night').click()
  if(k==='p')$('#motion').click()
  if(k==='r')go(index)
  if(k==='h')hide()
  if(k==='escape')$('nav').hidden=false
  if(+k>=1&&+k<=views.length)go(+k-1)
})
let start
renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
renderer.domElement.addEventListener('pointerup',e=>{
  if(window.playMode)return
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  if($('nav').hidden){hide();return}
  if(art.click){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight),camera)
    art.click(ray);dirty=true;renderer.shadowMap.needsUpdate=true
  }
})
function loop(now){
  const dt=Math.min(.1,(now-(last??now))*.001)
  last=now
  if(flight){setFlight(paused?1:T.MathUtils.clamp((now-flight.start)/880,0,1));dirty=true}
  orbit.update()
  if(blend!==Number(dark)){
    blend=paused?Number(dark):T.MathUtils.damp(blend,Number(dark),4,dt)
    if(Math.abs(blend-Number(dark))<.001)blend=Number(dark)
    light(blend);dirty=true
  }
  if(!paused&&art.update){elapsed+=dt;dirty=true}
  if(dirty){
    dirty=false
    const v=views[index]
    if(v.scene==='impact'){
      const age=v.age??(elapsed%(approach+aftermath)-approach)
      const cut=v.age==null&&!paused?Math.min(T.MathUtils.smoothstep(age,-approach,-approach+.25),1-T.MathUtils.smoothstep(age,aftermath-.38,aftermath)):1
      renderer.domElement.style.opacity=cut
      art.crash(elapsed,age,v.pair,v.loss||v.pair,camera.aspect)
    }else{
      if(renderer.domElement.style.opacity)renderer.domElement.style.opacity=''
      art.update?.(elapsed,blend)
    }
    if(first||elapsed-shadow>.125){renderer.shadowMap.needsUpdate=true;shadow=elapsed}
    render(world,orbit.getDistance())
    if(first){
      $('#status').hidden=true
      $('nav').hidden=query.has('clean')
      document.body.dataset.ready='yes'
      first=false
    }
  }
  requestAnimationFrame(loop)
}
if(window.playMode){
  orbit.enabled=false
  import('game').then(({start})=>start({camera,world,renderer,art,render,light,status:$('#status')})).catch(err=>{$('#status').textContent=err.message;console.error(err)})
}else requestAnimationFrame(loop)
