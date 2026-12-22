import * as T from 'three'
import {group,live,mat} from 'kit'
import {pi,tau} from 'studio'
import {stadium,running,swimming} from 'stadium'
const ink=0x162947,sun=0xffc126,skin=0xd58651,blue=0x2e70df,white=0xfff8e9
const ballG=new T.IcosahedronGeometry(1,1),boxG=new T.BoxGeometry()
const block=(g,x,y,z,w,h,d,m)=>live(g,boxG,m,x,y,z,{sx:w,sy:h,sz:d})
const sphere=(g,x,y,z,r,m)=>live(g,ballG,m,x,y,z,{sx:r,sy:r,sz:r})
const shade=new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false,color:0x171f3b})
function person(parent,x,z,color,yaw=0,swim=false){
 const root=group(parent,x,0,z,yaw),torso=group(root,0,.299,0)
 const shadow=live(root,new T.CircleGeometry(.179,16),shade,0,.012,0,{rx:-pi/2,sx:.783})
 if(swim)shadow.visible=false
 block(torso,0,.106,0,.203,.234,.135,color)
 block(torso,0,.014,0,.215,.076,.149,ink)
 block(torso,0,.146,-.071,.051,.101,.009,white)
 sphere(torso,0,.327,0,.109,skin)
 sphere(torso,0,.371,-.013,.113,swim?color:ink)
 block(torso,0,.364,.028,.211,.034,.173,swim?white:color)
 for(const s of [-1,1])block(torso,.044*s,.318,.098,.021,.032,.019,ink)
 const arms=[],legs=[]
 for(let s of [-1,1]){
   const arm=group(torso,s*.132,.181,0)
   block(arm,0,-.052,0,.065,.114,.102,color)
   block(arm,0,-.157,.012,.054,.126,.066,skin)
   sphere(arm,0,-.227,.026,.039,skin)
   arms.push(arm)
   const leg=group(torso,.055*s,0,0)
   block(leg,0,-.084,0,.072,.124,.083,skin)
   const knee=group(leg,0,-.134,0)
   block(knee,0,-.064,0,.061,.149,.062,white)
   block(knee,0,-.133,.032,.077,.062,.126,ink)
   legs.push({leg,knee})
 }
 function run(phase,air=0){
   torso.position.y=.304+air+.022*Math.abs(Math.sin(phase))
   torso.rotation.x=.131
   shadow.scale.y=1-air*.561
   for(let i=0;i<2;i++){
     const step=(i?1:-1)*(air>.029?.981:Math.sin(phase))
     arms[i].rotation.x=step*.956-.176
     legs[i].leg.rotation.x=-step*1.027-.241
     legs[i].knee.rotation.x=Math.max(.108,-step*1.136)
   }
 }
 return {root,torso,arms,legs,run}
}
function swimmer(g,z,col){
 const body=person(g,-3.21,z,col,pi/2,true)
 body.torso.rotation.x=pi/2
 body.root.scale.setScalar(.886)
 body.root.position.y=-.119
 const spray=Array.from({length:10},()=>sphere(body.root,0,0,0,.031,0xe2fbff))
 return (distance,phase,velocity)=>{
   body.root.position.x=-3.213+distance*6.487
   for(let j=0;j<2;j++){
     const a=phase+pi*j
     body.arms[j].rotation.x=a
     body.arms[j].rotation.z=(j?1:-1)*.309
     body.legs[j].leg.rotation.x=.297*Math.sin(a*2+j*pi)
   }
   spray.forEach((drop,k)=>{
     const t=(phase/tau+k*.18)%1
     drop.visible=velocity>.02
     drop.position.set((k%2?1:-1)*(.102+t*.193),.314+.097*Math.sin(t*pi),-.214-t*.443)
   })
 }
}
export function teams(root){
 const site=([x,z,,,r])=>group(root,x,0,z,r)
 const oval=site(running),water=site(swimming),pitch=site(stadium)
 oval.position.y=.104;pitch.position.y=.125
 const sprinter=person(oval,-2.337,2.061,sun,pi/2)
 const racers=[swimmer(water,.279,sun),swimmer(water,-.279,blue),swimmer(water,-.84,0xe44746)]
 const goalie=person(pitch,3.878,0,0x1961b1,-pi/2),kicker=person(pitch,2.492,-.128,sun,pi/2)
 const ball=group(pitch,3.031,.083,0)
 sphere(ball,0,0,0,.085,white)
 for(const x of [-1,1])for(let j=0;j<5;j++){
   const a=j*tau/5+x*.35
   sphere(ball,x*.046,Math.sin(a)*.054,Math.cos(a)*.054,.018,ink)
 }
 const ballShadow=live(pitch,new T.CircleGeometry(.089,18),shade,3.031,.005,0,{rx:-pi/2})
 function kick(t,aim,guard){
   const reach=Math.min(1,Math.max(0,(t-.169)*2.891))
   const stop=guard===aim,f=Math.min(1,Math.max(0,(t-.176)*2.5))
   const rebound=stop?Math.max(0,t-.576):0
   const extension=Math.min(1,t*6)
   kicker.root.position.x=2.492+.236*extension
   kicker.root.position.z=-.247+.138*extension
   kicker.legs[0].leg.rotation.x=-1.43*Math.sin(Math.min(pi,t*9))
   kicker.arms[0].rotation.z=-.86;kicker.arms[1].rotation.z=.683
   goalie.root.position.z=guard*(.311+reach*.318)
   goalie.torso.rotation.z=guard*(.196+.784*reach)
   goalie.torso.position.y=.311+.116*Math.sin(pi*reach)
   goalie.arms[0].rotation.z=-1.149-reach*.96
   goalie.arms[1].rotation.z=1.149+reach*.96
   ball.position.set(3.031+f*(stop?.741:1.175)-rebound*.849,.086+.417*Math.sin(pi*f)+f*(stop?.412:.096)-rebound*.463,aim*.706*f)
   ball.rotation.z=-f*11
   ballShadow.position.x=ball.position.x;ballShadow.position.z=ball.position.z
 }
 const run=(x,t,h)=>{sprinter.root.position.x=x;sprinter.run(t*12,h)}
 const swim=(player,other,phase,speed)=>{
   racers[0](player,phase,speed)
   racers[1](Math.min(1,other),other*43,other)
   racers[2](Math.min(1,other*.818),other*38,other)
 }
 function reset(){run(-2.337,0,0);swim(0,0,0,0);kick(0,0,0)}
 reset()
 return {kick,run,swim,reset}
}
