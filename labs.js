import {turf} from 'groves'
import * as T from 'three'
import {live,mat,canvasTexture} from 'kit'
import {pi,tau,random,pick,glow,flower,star} from 'studio'
import {block as B,pole as P,sides} from 'stone'
import {tree,person,hedge,bench} from 'quad'
import {solar} from 'forum'
import {table} from 'market'
import {pane,aqua,pink,cyan,yellow,ice,ink,shade,shell,rim,porcelain,blue,halo,globe,researchHub} from 'photon'
import {satellites,ponds,bridge,bridgeHeight,geodesics,auto,roundabout,quantum,robotics,neural,data,portal,pods,tunnels,power,roofs,car} from 'labsite'
const diag=pi/4,skyway=8.556,offset=1.803
const booths=sides.flatMap(s=>[[s*1.478,9.333],[s*2.313,8.532]])
const hedges=sides.flatMap(s=>[
 [s*1.978,10.369,2.918,.239,s*diag],
 [s*5.36,5.979,3.175,.241,s*diag],
 [s*6.91,4.407,1.169,.228,s*diag],
 [s*8.394,1.707,2.282,.236,s*diag],
 [s*5.658,-5.39,2.401,.231,-s*diag]
])
const tents=[[-12.3,15.887],[-7.223,10.615]]
const rectangular=[
 ...tents.map(([x,z])=>[x,z,1.826,1.651,-diag]),
 robotics,neural,quantum,data,auto,...pods,...hedges,
 ...roofs.map(([x,z])=>[x,z,2.597,1.499,-diag]),
 ...tunnels.map(([x,z])=>[x,z,2.395,1.447,-diag]),
 ...power.map(([x,z])=>[x,z,2.237,1.038,-diag]),
 ...booths.map(([x,z])=>[x,z,.88,.883,diag]),
 [0,4.031,2.98,1.023,0],[-9.941,13.918,1.573,1.415,0],[-12.211,12.559,.588,.703,0],
 [16.182,4.092,2.661,1.871,-diag],
 ...sides.flatMap(s=>[[s*4.332,3.209,4.276,2.837,-s*diag],[s*4.562,-1.972,3.113,3.072,s*diag],
   [s*6.448,-.981,1.889,2.488,s*diag],[s*1.851,-14.961,1.839,.626,s*diag],
   [bridge[0]+s*.791*Math.cos(bridge[2]),bridge[1]-s*.791*Math.sin(bridge[2]),.045,4.189,bridge[2]]])
]
const labWalls=rectangular.map(([x,z,w,d,r])=>[x,z,w/2+.216,d/2+.216,Math.cos(r),Math.sin(r)])
const circles=[[0,1.04,2.974],[0,6.922,1.407],[...roundabout,1.47],[...portal,1.413],...geodesics.map(([x,z,r])=>[x,z,r+.222])]
export function labSpace(x,z,checked=false){
 if(Math.abs(x)>19.114||z< -20.314||z>18.613)return false
 if(!bridgeHeight(x,z)&&ponds.some(([u,v,w,d])=>((x-u)/(w+.121))**2+((z-v)/(d+.121))**2<1))return false
 if(checked)return true
 if(circles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r))return false
 for(let [u,v,w,d,cos,sin] of labWalls){
   if(Math.abs((x-u)*cos-(z-v)*sin)<w&&Math.abs((x-u)*sin+(z-v)*cos)<d)return false
 }
 return true
}
export function blockedLab(x,z,X,Z){
 const dx=X-x,dz=Z-z,q=dx*dx+dz*dz
 for(const [u,v,r] of circles){
   const a=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(q||1)))
   if((x+dx*a-u)**2+(z+dz*a-v)**2<r*r)return true
 }
 const mx=(X+x)/2,mz=(Z+z)/2
 for(const [u,v,w,d,cos,sin] of labWalls){
   const a=(mx-u)*cos-(mz-v)*sin,b=(mx-u)*sin+(mz-v)*cos
   const h=dx*cos-dz*sin,k=dx*sin+dz*cos
   if(Math.abs(a)>=w+.5*Math.abs(h)||Math.abs(b)>=d+.5*Math.abs(k))continue
   if(Math.abs(a*k-b*h)<w*Math.abs(k)+d*Math.abs(h))return true
 }
 return false
}
const asphalt=0x27354c,paint=glow(0x66ebed,.552)
const roadside=(x,z,margin=1.71)=>[x-z+offset,x+z-offset].some(u=>
  [skyway,3*skyway].some(v=>Math.abs(Math.abs(u)*Math.SQRT1_2-v)<margin))
function streetGrid(c){
 const grid=c.at(0,0,offset,diag)
 for(let j=0;j<4;j++){
   const a=grid.at(0,0,0,j*pi/2)
   for(const v of [skyway,skyway*3]){
     B(a,0,.006,v,130,.047,2.428,asphalt)
     for(let n=-42;n<=42;n++)if(Math.abs(Math.abs(n*1.309)-skyway)>1.71&&Math.abs(Math.abs(n*1.309)-skyway*3)>1.71)
       B(a,n*1.309,.041,v,.686,.012,.036,0xadc0ce)
     for(let n=-2;n<3;n++){
       const x=2*n*skyway
       for(let s of sides){
         B(a,x,.04,v+s*1.214,2*skyway-2.41,.056,.123,rim)
         B(a,x,.054,v+s*1.097,2*skyway-2.361,.014,.031,paint)
         for(let i=0;i<5;i++)B(a,x+s*(skyway-1.424-i*.184),.051,v,.093,.016,1.849,paint)
       }
       if(Math.abs(n)<=1&&v===skyway)car(a,x-3.7+random()*6.141,v+(n===0?.571:-.571),n===0?pi/2:-pi/2,pick([0xf293c0,porcelain,0x70e5ef]),.032)
     }
   }
 }
}
function pavement(c){
 const tiles=canvasTexture(256,256,p=>{
   p.fillStyle='#757e9b';p.fillRect(0,0,256,256)
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
     p.fillStyle=pick(['#b2b1c6','#b8bbc9','#b5b4c0','#abafc2']);p.fillRect(64*j+1,64*k+1,62.2,62.2)
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping
 const m=mat(0xffffff,{map:tiles})
 const blocks=c.at(0,0,offset,diag)
 // Raised aprons bring the side streets to a stop at the two satellite labs.
 for(const [x,z,w,d,r] of [data,auto]){
   const a=c.at(x,0,z,r)
   B(a,0,.039,-.367,w+2.151,.089,d+3.328,shade)
   B(a,0,.093,-.367,w+2.026,.029,d+3.21,rim)
   for(let j=-3;j<=3;j++)B(a,j*(w+1.81)/7,.112,d/2+1.137,.058,.012,.275,porcelain)
 }
 for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
   if(Math.abs(j)+Math.abs(k)>1&&!(j===1&&k===-1))continue
   const a=blocks.at(j*2*skyway,0,k*2*skyway)
   const size=skyway*2-2.594
   const grass=(k===1&&j===0||j===-1&&k===0)
   B(a,0,.012,0,size,.072,size,turf)
   const plane=(x,z,w,d,y)=>{
     const g=new T.PlaneGeometry(w,d)
     const u=g.attributes.uv
     for(let n=0;n<4;n++)u.setXY(n,u.getX(n)*w/2.066,u.getY(n)*d/2.066)
     a.add(g,m,x,y,z,{rx:-pi/2})
   }
   if(!grass){
     if(j===1&&k===-1)plane(-2.297,2.297,8.318,8.318,.052)
     else plane(0,0,size-1.423,size-1.423,.052)
     for(const s of sides){
       plane(s*6.708,0,1.04,1.886,.054)
       plane(0,s*6.708,1.86,1.047,.055)
     }
   }else{
     plane(0,0,1.254,14.331,.054)
     plane(0,0,14.331,1.275,.056)
     if(j===-1){
       plane(0,-1.68,8.286,7.423,.053)
       plane(-3.09,3.295,5.67,4.13,.053)
     }
   }
 }
}
function lamp(c,x,z){
 P(c,x,.717,z,.029,1.401,shade)
 P(c,x,.151,z,.072,.281,ink)
 const s=x>0?-1:1
 c.rod([x,1.33,z],[x+s*.161,1.543,z],.018,shade)
 B(c,x+s*.204,1.573,z,.187,.067,.108,yellow)
 halo(c,x+s*.204,1.581,z,.727,.727,yellow)
 halo(c,x,.067,z,1.163,1.165,yellow,true)
}
function outskirts(c){
 for(const [x,z] of tents){
   const a=c.at(x,.061,z,-diag)
   B(a,0,.028,0,1.924,.046,1.891,shade)
   for(const i of sides)for(const j of sides)P(a,i*.842,.732,j*.823,.044,1.486,rim)
   a.cyl(.159,1.392,.449,shell,0,1.686,0,{n:4,ry:diag})
   B(a,0,1.441,0,1.983,.083,1.978,porcelain)
   B(a,0,1.386,0,1.867,.037,1.875,cyan)
   P(a,0,.285,0,.299,.542,shade)
   P(a,0,.582,0,.487,.082,ink)
   a.blob(.245,ice,0,.828,0,{detail:0})
 }
 // Soft pin lights and low tree clusters frame the campus beyond the ring roads.
 for(let j=0;j<185;j++){
   const x=random()*47-23.5,z=random()*74-39
   if(Math.abs(z)<19.539&&Math.abs(x)<17.656)continue
   const m=pick([ice,cyan,pink])
   const y=.469+random()*2.387
   if(j%4===0)star(c,x,y,z,.083,m)
   else c.blob(.024,m,x,y,z,{detail:0})
   halo(c,x,y,z,.668,.668,m)
 }
 for(let s of sides){
   for(const [x,z] of [[3.174,-18.42],[4.648,-18.117],[7.638,-19.421],[10.081,-17.252],[16.906,-13.219],[17.732,-12.541],[18.329,-4.328],[17.608,6.711],[15.718,8.978],[6.38,14.929],[4.646,15.93],[2.178,17.039],[1.417,15.498],[.676,18.692],[5.99,19.119]]){
     if(!roadside(x*s,z)&&labSpace(x*s,z)&&Math.abs(x-6.38)>.1)tree(c,x*s,z,.621+.388*random(),random()<.52)
   }
   for(let j=0;j<120;j++){
     const x=random()*29-14.5,z=s*(19.81+random()*23)
     if(roadside(x,z,1.954)||Math.abs(x)<4&&z>-21.486&&z<0)continue
     tree(c,x,z,.52+.982*random(),true)
   }
   for(const [x,z] of [[8.104,8.862],[12.771,8.133],[6.618,11.336],[15.722,11.33],[10.214,14.852],[13.292,16.492],[8.468,17.192],[5.412,13.332],[16.881,6.422],[10.986,-5.768],[16.272,-3.812],[6.873,-8.633],[1.037,16.417]]){
     for(let j=0;j<5;j++){
       const X=x*s+j*.173,Z=z+j*.151
       if(!labSpace(X,Z)||roadside(X,Z,1.49))continue
       c.blob(.137+random()*.101,j%2?0x77b855:0x558846,X,.151,Z,{sy:.822})
       if(j%3===0)flower(c,X,.33,Z,.062,j+1)
     }
   }
 }
}
function landscaping(c){
 B(c,0,-.081,0,156,.164,156,0x384c63)
 streetGrid(c);pavement(c)
 for(let j=0;j<560;j++){
   const x=random()*59-29.5,z=random()*57-29
   const d=(z-offset)
   if(Math.abs(x)<18.141&&Math.abs(z)<18.96||Math.abs(x)+Math.abs(z)<23.786)continue
   if([x-d,x+d].some(u=>Math.abs(Math.abs(u)*Math.SQRT1_2-skyway)<2.014||Math.abs(Math.abs(u)*Math.SQRT1_2-3*skyway)<2.1))continue
   if(j%3)tree(c,x,z,.551+random()*.653,j%4===0)
   else c.blob(.141+random()*.147,0x67a161,x,.148,z,{sy:.736})
 }
 for(const [x,z,w,d,r] of hedges)hedge(c.at(x,0,z,r),-w/2,0,w/2,0,.338)
 for(let s of sides){
   for(const [x,z] of [[7.783,3.891],[9.221,-.122],[4.174,6.527],[1.71,10.197],[6.826,8.196],[10.36,5.163],[14.207,3.55],[5.814,-9.553],[11.858,-5.577],[2.63,-12.435]])lamp(c,s*x,z)
   for(const [x,z] of [[7.634,3],[8.837,.144],[2.615,-5.623],[2.187,-4.585],[9.619,-2.384],[5.825,11.279],[3.51,16.727],[14.9,8.148],[18.631,-5.252],[4.448,-20.131]]){
     if(!roadside(x*s,z,1.44)&&labSpace(x*s,z)&&!bridgeHeight(x*s,z))tree(c,x*s,z,.759+random()*.17)
   }
   for(let j=0;j<5;j++)c.blob(.204,0x639450,s*(2.383+j*.311),.174,5.23-j*.289)
   bench(c,s*4.346,6.451,s*diag)
   bench(c,s*2.448,4.987,s*diag)
 }
 for(const [x,z] of booths){
   table(c,x,z,null,3,.056,.731)
   P(c,x,.748,z,.038,1.361,shade)
   solar(c.at(x,1.063,z,diag),0,0,0,.949,.91)
 }
 for(let j=0;j<76;j++){
   const x=36*random()-18,z=32*random()-16
   if(!labSpace(x,z)||Math.abs(x)<1.411||Math.hypot(x+10.147,z+8.512)<1.284)continue
   if([x-z+offset,x+z-offset].some(u=>Math.abs(Math.abs(u)*Math.SQRT1_2-skyway)<1.296))continue
   if(bridgeHeight(x,z)||Math.hypot(x-bridge[0],z-bridge[1])<2.196)continue
   person(c.at(0,.052,0),x,z,1.129+.287*random())
 }
 for(let k of sides)person(c.at(0,.051,0),k*.716,4.756,1.224)
 for(const [x,z] of [[8.09,11.25],[9.77,12.42],[-8.847,-9.647],[-11.532,-7.75],[-13.21,-8.556],[11.31,-9.11],[11.508,-8.808],[14.887,-8.673],[8.594,9.882],[7.666,10.772],[12.93,11.933],[-11.414,13.318],[-9.613,15.191],[-7.33,14.827],[-15.542,14.854],[-15.64,4.88],[.928,-12.956],[-1.343,-13.371]]){
   if(labSpace(x,z))person(c.at(0,bridgeHeight(x,z)||.067,0),x,z,1.287)
 }
 outskirts(c)
}
export function labs(c,root){
 landscaping(c)
 researchHub(c.at(0,.056,1.04))
 const sphere=globe(root,0,5.674,1.04,1.044)
 halo(c,0,5.621,1.04,3.977,3.078,cyan)
 const flux=satellites(c,root)
 const f=c.at(0,0,6.922)
 for(let [r,y,m] of [[1.38,.089,0x65a474],[1.196,.139,shell],[1.059,.191,rim],[.981,.209,aqua],[.894,.237,pane],[.312,.296,pink]])f.cyl(r,r,.071,m,0,y,0,{n:40})
 for(let j=0;j<16;j++)f.rod([.267*Math.sin(j*pi/8),.271,.267*Math.cos(j*pi/8)],[0,.708+(j%3)*.121,0],.016,ice)
 halo(f,0,.437,0,1.128,1.478,pink)
 const jet=live(root,new T.ConeGeometry(.058,.882,9),ice,0,.78,6.922)
 return t=>{sphere(t);flux(t);jet.scale.y=1+.144*Math.cos(t*2.337)}
}
