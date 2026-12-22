import * as T from 'three'
import {bank,riverWidth,buildings} from 'quad'
import {furniture} from 'reading'
import {plazaBlocks,coffee,spring,stream} from 'plaza'
import {fixtures} from 'canteen'
import {suiteBlocks} from 'bedroom'
import {dormBlocks} from 'dorm'
import {onLand,surfaceY} from 'moonwater'
import {paintBlocks,cherryTrees} from 'atelier'
import {arenaBlocks,freeArena,crossesWall} from 'arena'
import {floorBlocks} from 'hackroom'
import {bridgeY} from 'grounds'
import {labSpace,blockedLab} from 'labs'
import {bridgeHeight} from 'labsite'
import {trainingBlocks} from 'training'
import {freeSport,sportWall,sportY} from 'sports'
import {clamp} from 'core'
const quadBlocks=[...buildings,[6.54,-6.84,1.36,1.36],[6.36,.08,2.72,3.15],[-1.65,1.048,3.65,2.166],[-13.56,7.9,2.71,1.82],[-3.93,-5.585,2.74,1.74]]
for(const s of [-1,1]){
  quadBlocks.push([-1.65+s*3.031,.921,1.113,.5])
  for(const z of [2.976,9.83])quadBlocks.push([-1.65+s*3.269,z,2.73,.258])
  for(const x of [-7.744,3.961])quadBlocks.push([x,6.4+s*1.674,.245,1.287])
}
const smaller=[[0,-1.65,5.152,3.23],[-2.17,1.43,.34,2],[2.17,1.43,.34,2],[-3.89,.75,2.274,2.299],[3.89,.75,2.274,2.299]]
const barriers={campus:quadBlocks,room:furniture,plaza:plazaBlocks,canteen:fixtures,arena:arenaBlocks,workshop:floorBlocks,labs:[],training:trainingBlocks}
const obstacles=map=>barriers[map]??smaller
barriers.sports=[]
barriers.painting=paintBlocks
barriers.dormitory=dormBlocks
barriers.bedroom=suiteBlocks
// The awards podium on the original campus is replaced by an open stretch of path.
barriers.district=arenaBlocks.filter(([,z])=>z!==13.493)
for(const [x,z] of cherryTrees)barriers.district.push([x,z,.17,.17])
for(const s of [-1,1]){
 barriers.district.push([s*5.664,5.368,1,1],[s*2.541,11.997,.15,.15])
 for(let j=0;j<3;j++)barriers.district.push([s*(2.783+j*.604),8.339+j*.431,.694,.452])
}
function inBounds(map,x,z,checkedWalls=false){
 if(map==='dormitory')return onLand(x,z)
 if(map==='sports')return freeSport(x,z,checkedWalls)
 const campus=map==='campus',inside=map==='room'||map==='bedroom'
 if(campus){
   if(Math.abs(x)>16.48||z< -17.52||z>16.41||Math.hypot(x+1.65,z-6.4)<1.46)return false
   if(Math.abs(z-bank(x))<riverWidth(x)+.147&&riverWidth(x)>0&&Math.abs(x+1.65)>.68)return false
 }else if(map==='plaza'){
   if(Math.abs(x)>16.546||z< -15.33||z>17.96)return false
   if(Math.hypot(x-coffee[0],z-coffee[1])<3.206||Math.hypot(x-spring[0],z-spring[1])<1.485)return false
   if(Math.abs(z-stream(x))<1.91&&Math.abs(x+.98)>.694)return false
 }else if(map==='arena'||map==='district'){
   return freeArena(x,z,checkedWalls)
 }else if(map==='labs'){
   return labSpace(x,z,checkedWalls)
 }else if(inside||map==='canteen'||map==='workshop'||map==='training'||map==='painting'){
   if(Math.abs(x)>7.484||z>5.353||z< -4.924)return false
 }else if(Math.hypot(x,z)>5.856)return false
 return true
}
export function walkable(map,x,z){
 if(!inBounds(map,x,z))return false
 const blockers=obstacles(map)
 for(const [u,v,w,d] of blockers)if(Math.abs(x-u)<w/2+.219&&Math.abs(z-v)<d/2+.219)return false
 return true
}
// Grid search and a line-of-sight pass let click navigation take short paths around solid objects.
const dim=169,origin=84,step=.25
const id=(x,z)=>Math.round(x/step+origin)+dim*Math.round(z/step+origin)
const coords=i=>[(i%dim-origin)*step,(Math.floor(i/dim)-origin)*step]
const grids=new Map()
function clear(map,a,b){
 // Separating axes of a segment and each expanded footprint. This includes
 // diagonal corner contacts that can fall between discrete samples.
 const dx=(b[0]-a[0])/2,dz=(b[1]-a[1])/2,mx=a[0]+dx,mz=a[1]+dz
 for(const [x,z,w,d] of obstacles(map)){
   const u=mx-x,v=mz-z,hx=w/2+.219,hz=d/2+.219
   if(Math.abs(u)>=hx+Math.abs(dx)||Math.abs(v)>=hz+Math.abs(dz))continue
   if(Math.abs(dx*v-dz*u)<hx*Math.abs(dz)+hz*Math.abs(dx))return false
 }
 if((map==='arena'||map==='district')&&crossesWall(...a,...b))return false
 if(map==='labs'&&blockedLab(...a,...b))return false
 if(map==='sports'&&sportWall(...a,...b))return false
 const n=Math.ceil(Math.hypot(dx,dz)/.014)
 for(let j=1;j<n;j++)if(!inBounds(map,a[0]+2*dx*j/n,a[1]+2*dz*j/n,true))return false
 return true
}
export function route(map,a,b){
 if(!walkable(map,...b))return null
 if(clear(map,a,b))return [b]
 if(!grids.has(map))grids.set(map,Uint8Array.from({length:dim**2},(_,i)=>+walkable(map,...coords(i))))
 const grid=grids.get(map)
 const parent=new Int32Array(dim**2).fill(-1)
 const from=id(...a),to=id(...b),queue=[from]
 parent[from]=from
 let found=false
 for(let k=0;k<queue.length;k++){
   const p=queue[k]
   if(p===to){found=true;break}
   for(const d of [-1,1,dim,-dim]){
     const next=p+d
     if(parent[next]===-1&&(grid[next]||next===to)){
        // An angled building can cross the space between two free grid cells.
        if((map==='arena'||map==='district'||map==='labs'||map==='sports'||map==='dormitory'||map==='bedroom')&&!clear(map,p===from?a:coords(p),next===to?b:coords(next)))continue
        parent[next]=p;queue.push(next)
     }
   }
 }
 if(!found)return null
 const path=[b]
 for(let p=parent[to];p!==from;p=parent[p])path.unshift(coords(p))
 const result=[]
 for(let i=0;i<path.length;){
   let j=path.length-1
   while(j>=i&&!clear(map,a,path[j]))j--
   if(j<i)return null
   result.push(a=path[j]);i=j+1
 }
 return result
}
export function locationY(map,x,z){
 if(map==='dormitory')return surfaceY(x,z)
 if(map==='bedroom')return Math.abs(x+.294)<3.282&&Math.abs(z-1.161)<2.19?.12:.085
 if(map==='sports')return sportY(x,z)||.069
 if(map==='labs'){
   if(Math.abs(x)<1.217&&z>3.9&&z<4.72)return clamp((4.723-z)*.39,.067,.263)
   return bridgeHeight(x,z)||.068
 }
 if(map==='training'||map==='painting')return .078
 if(map==='arena'||map==='district')return bridgeY(x,z)||.055
 if(map==='workshop')return Math.abs(x)<1.164&&z>1.013?.111:.082
 if(map==='plaza'){
   if(Math.abs(x+.98)<.769&&Math.abs(z-14.383)<3.132)return .111+.514*Math.cos((z-14.383)*.513)
   if(Math.abs(x-1.75)<1.896&&z< -2.214&&z> -4.23)return clamp((-2.213-z)*.501,.05,.605)
   if(Math.hypot(x-spring[0],z-spring[1])<2.21)return .118
   return .034
 }
 if(map==='canteen')return Math.abs(x)<1.148&&z>2.924?.108:.049
 if(map==='campus'){
   if(Math.abs(x+1.65)<.971&&Math.abs(z-13.276)<3.22)return .103+.486*Math.cos((z-13.276)*.49)
   if(Math.abs(x+1.65)<1.541&&z>.071&&z<2.32)return clamp((2.341-z)*.528,.067,.59)
   return .065
 }
 return map==='room'?.055:Math.hypot(x,z-4.27)<1.18?.154:.072
}
export function screen(camera,x,y,z){
 const p=new T.Vector3(x,y,z).project(camera)
 return [(1+p.x)*innerWidth*.5,(1-p.y)*innerHeight*.5]
}
export function pick(camera,e,targets,surface,map){
 const raycaster=new T.Raycaster()
 raycaster.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 const ray=raycaster.ray,p=new T.Vector3()
 // Intersect actual visible geometry before considering a destination beyond it.
 const first=raycaster.intersectObject(surface,true).find(h=>h.object.isMesh&&h.object.material.blending!==T.AdditiveBlending)
 for(const t of targets){
   if(!t.object)continue
   const [x,z,w,d,yaw=0]=t.object
   const local=ray.clone()
   local.origin.sub(new T.Vector3(x,0,z))
   local.applyMatrix4(new T.Matrix4().makeRotationY(-yaw))
   if(local.intersectBox(new T.Box3(new T.Vector3(-w/2,0,-d/2),new T.Vector3(w/2,t.high,d/2)),p)
      &&(!first||local.origin.distanceTo(p)<=first.distance+.126))return t
 }
 if(!first)return null
 p.copy(first.point)
 if(p.y>locationY(map,p.x,p.z)+.159)return {blocked:true}
 const near=targets.find(t=>Math.hypot(t.x-p.x,t.z-p.z)<.73)
 return near||{x:p.x,z:p.z}
}
