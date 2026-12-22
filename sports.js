import {teams} from 'athletes'
import {surface} from 'current'
import * as T from 'three'
import {mat,canvasTexture} from 'kit'
import {random,pick,pi,tau,flower} from 'studio'
import {block as B,pole as P,sides} from 'stone'
import {person,ground,hedge,bench,tree,lightpost,fountain} from 'quad'
import {streets} from 'grounds'
import {slate,stone,pearl,steel,solar,blue} from 'forum'
import {stadiumBowl,stadium,running,swimming,local,flag} from 'stadium'
import {tennis,hoops,wall,dome,boxing,podium,cup,spring,track,pool,court,gym,ring,climbing,medals,trophy} from 'venues'

function shot(name,site,eye,aim,fov,min=1.528){
 const point=([x,y,z])=>{const [X,Z]=local(site,x,z);return [X,y,Z]}
 return {name,scene:'sports',camera:[point(eye),point(aim),fov,min]}
}
export const views=[
 {name:'Sports Arena',scene:'sports',camera:[[0,62.19,104],[0,.39,0],10.491,1.747],portrait:[[0,76,84],[0,.28,.245],13.147,1.176]},
 shot('The final',stadium,[-5.153,7.028,12.13],[0,.758,0],39.714,1.515),
 shot('Hurdles',running,[0,6.802,9.341],[0,.288,2.133],28.25,1.57),
 shot('Aquatics',swimming,[0,7.612,8.593],[0,.262,-.166],32.62,1.46),
 shot('Penalty spot',stadium,[-2.177,2.657,0],[2.766,.503,0],32,1.324),
 shot('Medal plaza',podium,[5.302,5.463,10.929],[0,.925,1.237],31.526),
 shot('Climbing park',wall,[-4.988,4.274,6.244],[0,.887,-.592],36.337),
 shot('Courtside',tennis,[-8.521,7.551,11.069],[3.415,.689,-.715],35.207)]
const diag=pi/4,river=[7,-7,0,0,-diag]
export const center=u=>1.562*Math.exp(-((u+6.872)**2)/36)+.48*Math.sin(.694*u)
export const width=u=>.84+.117*Math.sin(.791*u)
export const crossings=[-11.47,-.584,6.43]
export const bridges=crossings.map(u=>[...local(river,u,center(u)),0,0,-diag])
function coords(x,z,[u,v,,,r]){
 return [(x-u)*Math.cos(r)-(z-v)*Math.sin(r),(x-u)*Math.sin(r)+(z-v)*Math.cos(r)]
}
export function sportY(x,z){
 for(const bridge of bridges){
   const [u,v]=coords(x,z,bridge)
   if(Math.abs(u)<.687&&Math.abs(v)<2.27)return .087+.384*Math.cos(v*pi/4.55)
 }
 return 0
}
const green=[[3.641,14.397,2.32,.28,-diag],[-3.641,14.397,2.32,.28,diag],
 [-5.29,11.41,1.944,.243,diag],[6.093,11.301,1.047,.253,-diag],
 [-5.004,6.064,1.838,.24,-.49],
 [-9.261,-5.96,1.688,.285,-diag],
 [9.835,.934,1.744,.254,.519],[10.131,-10.13,2.259,.264,.758]]
const stands=[[11.925,-11.872,3.689,.969,diag],[8.103,-6.72,2.297,.962,diag],[14.952,-8.398,2.817,.909,-diag]]
const gates=sides.flatMap(s=>sides.map(k=>[...local([3.831*s,16.13,0,0,s*diag],k*1.112,0),.219,.347,s*diag]))
const boxes=[swimming,tennis,hoops,wall,podium,...stands,...green,...gates,
 ...bridges.flatMap(site=>sides.map(k=>[...local(site,k*.784,0),.067,4.407,-diag])),
 [...local(running,0,-3.557),5.12,1.265,running[4]],
 ...sides.flatMap(k=>[[...local(stadium,0,k*5.409),1.738,.822,stadium[4]],
 [...local(stadium,k*7.484,0),2.226,.852,stadium[4]-pi/2]])]
const circles=[dome,boxing,cup,spring,[...local([0,0,0,0,0],-4.439,12.009),.806],[4.432,12.009,.806]]
// Rounded ends and straight edges use the same transforms as the venue meshes.
for(const [site,l,r] of [[stadium,2.212,5.284],[running,2.474,3.049]]){
 boxes.push([site[0],site[1],2*l,2*r,site[4]])
 for(let k of sides)circles.push([...local(site,k*l,0),r])
}
const walls=boxes.map(([x,z,w,d,r])=>[x,z,w/2+.213,d/2+.213,Math.cos(r),Math.sin(r)])
export function sportWall(x,z,X,Z){
 const dx=X-x,dz=Z-z,q=dx*dx+dz*dz
 for(const [u,v,r] of circles){
   const a=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(q||1)))
   if((x+dx*a-u)**2+(z+dz*a-v)**2<(r+.212)**2)return true
 }
 for(const [u,v,w,d,cos,sin] of walls){
   const mx=(X+x)/2-u,mz=(Z+z)/2-v
   const a=mx*cos-mz*sin,b=mx*sin+mz*cos
   const h=dx*cos-dz*sin,k=dx*sin+dz*cos
   if(Math.abs(a)>=w+.5*Math.abs(h)||Math.abs(b)>=d+.5*Math.abs(k))continue
   if(!q||Math.abs(a*k-b*h)<w*Math.abs(k)+d*Math.abs(h))return true
 }
 return false
}
export function freeSport(x,z,checked=false){
 if(Math.abs(x)>19.946||Math.abs(z)>20.141||Math.abs(x)+Math.abs(z)>27.36)return false
 const [u,v]=coords(x,z,river)
 if(Math.abs(v-center(u))<width(u)+.153&&!sportY(x,z))return false
 return checked||!sportWall(x,z,x,z)
}
function waterway(c){
 const a=c.at(7,0,-7,-diag)
 for(const [offset,y,m] of [[.217,.051,0xcfb88c],[.033,.061,0x75c7ca],[-.124,.066,0x53a8bd],[-.338,.071,0x4394ac]]){
   const p=[]
   for(let k of sides)for(let j=-107;j<=107;j++){
     const u=.226*j*k
     p.push(new T.Vector2(u,-center(u)+k*(width(u)+offset)))
   }
   a.add(new T.ShapeGeometry(new T.Shape(p)),offset>.1?m:surface(m),0,y,0,{rx:-pi/2})
 }
 for(let j=0;j<143;j++){
   const u=random()*39-19.5
   a.blob(.126,0x8cced9,u,.081,center(u)+(random()-.5)*1.24,{sy:.017,sz:.138,detail:0})
 }
 // Carry the perimeter roads over the stream, with stone barriers on the deck.
 for(let s of sides){
   const u=21.154*s,b=a.at(u,0,center(u))
   B(b,0,.024,0,2.907,.136,3.737,0x737882)
   for(let k of sides){
     B(b,1.41*k,.17,0,.107,.209,3.871,stone)
     B(b,1.243*k,.098,0,.035,.008,3.736,pearl)
     B(b,0,.098,.878*k,.037,.011,.713,pearl)
   }
 }
 for(let u of crossings){
   const b=a.at(u,0,center(u))
   for(let j=-12;j<=12;j++){
     const z=j*.181,y=.08+.384*Math.cos(z*pi/4.55),o={rx:.266*Math.sin(z*pi/4.55)}
     B(b,0,y-.098,z,1.639,.192,.195,stone,o)
     for(let k of sides){
       B(b,k*.784,y+.048,z,.077,.109,.189,pearl,o)
       B(b,k*.784,y+.433,z,.046,.051,.194,slate,o)
       if(j%2===0)P(b,k*.784,y+.228,z,.022,.387,slate)
     }
   }
 }
}
const paths=[
 [-4.62,16.798,-7.403,19.578,1.693],[4.62,16.798,7.403,19.578,1.693],
 [-6.2,8.219,0,13.852,1.646],[2.339,12.342,7.433,11.653,1.381],
 [0,17.023,0,27.891,2.221],[8.258,-10.73,14.994,-4.032,1.468],
 [8.943,-10.246,14.711,-15.16,1.372],[14.672,-4.12,19.479,-8.711,1.517],
 [-20.91,5.433,-8.431,-7.284,1.5],[-17.303,-4.572,-4.672,-17.052,1.629],
 [-4.514,-19.893,-2.728,-12.96,1.404],[-3.105,-12.916,5.811,-12.916,1.524],
 [-8.113,-3.923,-4.594,-.401,1.466],[-9.747,-7.011,-5.672,-10.829,1.439],
 [-2.856,-10.266,1.911,-5.468,1.571],[6.438,-13.201,1.276,-5.052,1.835],
 [-16.463,9.111,-7.31,.655,1.576],[-11.212,3.708,-1.591,13.534,1.902],
 [-12.115,17.627,-3.835,9.106,1.892],[0,20.967,0,6.672,2.194],
 [0,13.788,10.732,3.167,1.818],[3.362,8.037,11.016,15.724,1.598],
 [3.63,17.493,12.131,9.124,1.671],[8.42,1.907,16.368,-6.033,1.762],
 [5.938,-2.715,15.764,6.986,1.523],[4.468,-4.281,15.743,-15.467,1.782],
 [6.211,.759,11.364,-4.394,1.564],[4.628,-12.734,10.254,-7.247,1.726]]
function pave(c){
 const map=canvasTexture(256,256,p=>{
   p.fillStyle='#c5bba8';p.fillRect(0,0,256,256)
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
     p.fillStyle=pick(['#ded9c7','#e4dece','#ded7c3','#e6dbc6']);p.fillRect(64*j+1,64*k+1,62,62)
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const tile=mat(0xffffff,{map})
 let h=.022
 function lay(g,x,z,r=0){
   const u=g.attributes.uv,p=g.attributes.position
   for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/1.553,p.getY(k)/1.553)
   c.at(x,0,z,r).add(g,tile,0,h+=.00035,0,{rx:-pi/2})
 }
 for(let [x,z,X,Z,w] of paths)lay(new T.PlaneGeometry(Math.hypot(x-X,z-Z),w),(x+X)/2,(z+Z)/2,-Math.atan2(Z-z,X-x))
 for(const [x,z,r] of [[4.94,-14.12,4.827],[-5.954,-7.198,3.288],[7.557,11.691,2.044],[0,13.719,4.281]])lay(new T.CircleGeometry(r,54),x,z)
 const [x,z,,,r]=stadium
 lay(new T.PlaneGeometry(4.425,13.692),x,z,r)
 for(let k of sides)lay(new T.CircleGeometry(6.845,54),...local(stadium,k*2.212,0))
 for(let k of sides)lay(new T.PlaneGeometry(3.331,6.02),4.226*k,16.49,k*diag)
}
function garden(c){
 ground(c,false);B(c,0,-.193,0,164,.26,164,0x96bf57)
 streets(c.at(0,0,0,0,1.119))
 pave(c);waterway(c)
 for(const [x,z,w,d,r] of green)hedge(c.at(x,0,z,r),-w/2,0,w/2,0,.32)
 for(const [x,z,w,d,r] of stands){
   const a=c.at(x,0,z,r)
   for(let i of sides)P(a,i*w*.423,.532,0,.041,1.097,steel)
   solar(a,0,.833,0,w,d)
 }
 for(let j=0;j<717;j++){
   const x=53*random()-26.5,z=78*random()-39
   if(Math.abs(x)+Math.abs(z)<32.513||Math.abs(Math.abs(x)-Math.abs(z))<3.264||Math.abs(Math.abs(Math.abs(x)-Math.abs(z))-14.846)<2.489)continue
   const [u,v]=coords(x,z,river)
   if(Math.abs(v-center(u))<1.477)continue
   tree(c,x,z,.654+random()*.818,j%5!==1)
 }
 for(let s of sides){
   const b=c.at(4.432*s,0,12.009,-s*diag)
   B(b,0,.31,0,1.061,.536,.654,stone)
   for(let k of sides)P(b,k*.47,.66,0,.022,1.241,slate)
   for(let j=-3;j<=3;j++)B(b,j*.184,1.292,0,.186,.081,.957,j%2?blue:pearl,{rx:.187})
   bench(c,6.238*s,14.881,-diag*s)
   for(let [x,z] of [[5.711,14.225],[3.885,17.79],[3.104,11.266],[7.778,1.687],[10.351,4.213],[7.615,7.962]])lightpost(c,s*x,z)
   for(const [x,z] of [[2.567,14.96],[6.254,13.231],[6.118,9.263],[5.138,8.813],[8.357,2.184],[13.14,-3.013],[10.39,-4.157],[16.052,-5.263],[14.34,1.367],[3.06,6.866],[1.416,8.193],[5.452,16.836],[14.61,10.275],[11.879,12.231],[8.211,16.708],[12.687,-11.468],[17.686,-6.718],[18.684,-4.736],[16.392,4.136],[3.718,-8.615],[10.474,-12.318],[8.039,-14.055],[6.81,-18.533]]){
     if(freeSport(x*s,z)&&!sportY(x*s,z)&&Math.hypot(x*s-4.314,z-6.03)>1.25)tree(c,x*s,z,.661+random()*.317)
   }
 }
 for(let n=0;n<137;n++){
   const [x,z,X,Z,w]=pick(paths),t=random(),u=x+t*(X-x)+(random()-.5)*w*.632,v=z+t*(Z-z)+(random()-.5)*w*.634
   if(!freeSport(u,v)||Math.hypot(u+3.128,v-9.316)<1.13)continue
   person(c.at(0,sportY(u,v)||.041,0),u,v,.915+.354*random())
 }
 for(let j=0;j<78;j++){
   const x=random()*36-18,z=random()*35-17
   if(!freeSport(x,z)||sportY(x,z))continue
   for(let k=0;k<3;k++)c.blob(.131,0x6eaa4c,x+k*.136,.088,z+k*.073,{sy:.69})
   flower(c,x,.192,z,.065,j%5)
 }
 for(let k of sides){
   for(let n=0;n<4;n++){
     const x=k*(1.489+n*.511),z=14.308+random()*.572
     person(c.at(0,.04,0),x,z,1.026+random()*.186)
   }
   for(let n=0;n<3;n++){
     const a=c.at(k*(2.459+.398*n),0,11.58+.18*n,-k*.842)
     P(a,0,.919,0,.021,1.794,steel)
     B(a,.17,1.453,0,.32,.648,.034,[blue,0xf0b042,0xd3505a][n])
   }
   for(let n=0;n<4;n++){
     const x=k*(7.438+random()*1.662),z=17.472+random()*2
     tree(c,x,z,.693+random()*.254,true)
   }
   hedge(c,k*1.93,19.137,k*4.611,16.508)
   for(let [x,z] of [[13.067,-7.518],[9.225,-8.803],[10.121,-7.832],[12.109,-4.874],[6.428,-8.661],[1.884,-10.339],[11.476,-13.633],[2.439,-20.882],[4.316,-19.624],[15.591,-6.186]]){
     if(freeSport(x*k,z)&&!sportY(x*k,z))tree(c,x*k,z,.55+random()*.357,random()<.34)
   }
   for(let n=0;n<3;n++)flag(c,k*(1.84+.462*n),0,7.785-.132*n,n%2?blue:0xeaae26)
 }
}
export function sports(c,root){
 garden(c)
 const build=([x,z,,,r=0],fn)=>fn(c.at(x,0,z,r))
 build(stadium,stadiumBowl);build(running,track);build(swimming,pool)
 build(tennis,a=>court(a,false));build(hoops,a=>court(a,true))
 build(wall,climbing);build(dome,gym);build(boxing,ring)
 build(podium,medals);build(cup,trophy)
 root.userData.teams=teams(root)
 const spray=fountain(c,root,spring)
 return t=>spray(t)
}
