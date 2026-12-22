import {meadow,footpath,foliageTree,shrub} from 'groves'
import {surface} from 'current'
import * as T from 'three'
import {mat,group,live} from 'kit'
import {random,pick,pi,tau,tube,glow,flower} from 'studio'
import {block,pole,path,face,library,hall,clockTower,sandstone,light,shade,dark,iron,brass,oak,pane,lamp,sides} from 'stone'
const grasses=[0x85b859,0x96c650,0x9ec955,0x66ac53,0x74ae48], trunk=0x895030
const mint=surface(0x44aeae), white=0xfff5da
export const door=[-1.65,2.38],pool=[-1.65,6.4]
export const buildings=[[-1.65,-1.98,9.4,3.68],[-13,-2.03,6.1,4,3.21,0xe7ceab,2],[-13.56,5.45,5.43,3.13,2.95,0xb96548,3],[-12,-9.42,6.49,3.06,2.94,0xcc6d45,0],[-3.93,-8.11,6.24,3.25,2.86,0xdfba88,1],[13.06,-6.61,6.17,2.74,3.16,0xc36950,0],[14.73,-2.8,2.82,5.11,3.16,0xc36950,0],[12.17,1.092,6.85,2.63,3.26,0xd17d59,0],[12.52,5.17,6.34,2.78,3.24,0xbb644c,0],[14.373,8.58,2.632,4.216,3.21,0xc87555,0],[11.89,11.84,7.614,2.513,3.24,0xc87555,0]]
export function tree(c,x,z,size=1,conifer=false){
 foliageTree(c,x,z,size,conifer)

}
export function hedge(c,x,z,X,Z,h=.29){
 const n=Math.ceil(Math.hypot(X-x,Z-z)/.272)
 path(c,x,z,X,Z,.285,0x36733a,h*.46,h)
 for(let i=0;i<n;i++){
   const t=(i+.5)/n
   shrub(c,x+(X-x)*t,h*.864,z+(Z-z)*t,.216,i%5?'spring':'lime')
   if(i%3===1)flower(c,x+(X-x)*t,h+.096,z+(Z-z)*t,.061,i)
 }
}
export function bench(c,x,z,ry=0){
 const a=c.at(x,0,z,ry)
 for(let i=-1;i<2;i++)block(a,0,.226,i*.091,1.014,.056,.085,oak)
 for(const k of sides){
   block(a,0,.399+k*.063,-.119,1.02,.096,.055,oak)
   block(a,k*.389,.119,0,.053,.218,.202,iron)
   block(a,k*.389,.312,-.126,.039,.412,.048,iron)
 }
}
export function lightpost(c,x,z){
 pole(c,x,.088,z,.077,.171,iron);pole(c,x,.548,z,.024,1.018,iron)
 pole(c,x,1.044,z,.091,.075,iron)
 pole(c,x,1.154,z,.076,.178,lamp)
 c.cone(.13,.114,iron,x,1.29,z,{n:6})
}
export function person(c,x,z,s=1,rig){
 const a=rig?c:c.at(x,0,z,random()*tau,s)
 const shirt=pick([0xd27346,0x5489b8,0xf7cf52,0xe2595a,0xf4e2c5,0x599383])
 const skin=pick([0xbd7753,0xf4c193,0x9d6047])
 const e=a.pose.elements
 const style=rig?.style??Math.floor(Math.abs(e[12]*21+e[14]*43+e[2]*19))%9
 const hair=[0x34242b,0x301e25,0x965432,0x462e27,0x172230,0x64312c,0xbd7549,0x2f2833,0x332335][style]
 const pants=style%3===2?0x366185:iron
 for(let k of sides){
   const leg=rig?.legs[+(k>0)]??a,arm=rig?.arms[+(k>0)]??a
   leg.rod([.044*k,.21,0],[k*.049,.036,k*.031],.031,pants)
   block(leg,.05*k,.034,.017+k*.031,.067,.05,.09,style%2?0x372938:0xf0e7ce)
   arm.rod([.072*k,.331,0],[k*.12,.203,-k*.04],.028,shirt)
   arm.blob(.029,skin,k*.121,.184,-k*.041,{detail:0})
   block(a,k*.031,.427,.076,.014,.024,.013,0x342536)
 }
 pole(a,0,.263,0,.082,.177,shirt)
 pole(a,0,.342,0,.079,.021,style%2?0xf7e6b4:dark)
 a.blob(.082,skin,0,.431,0)
 a.blob(.087,hair,0,.471,-.017,{sy:.835})
 a.blob(.055,hair,-.039,.482,.039,{sy:.503,rz:.341})
 if(style%3===1)a.blob(.073,hair,0,.463,-.092,{sy:1.351})
 if(style===3||style===6){
   pole(a,0,.514,0,.081,.062,shirt)
   block(a,0,.491,.068,.143,.017,.104,shirt)
 }else if(style%3===2)a.blob(.048,hair,.043,.549,-.042)
 if(style%2===0){
   block(a,0,.265,-.075,.132,.146,.072,0x6d4337)
   block(a,0,.286,-.115,.119,.061,.023,0xc07938)
   block(a,0,.261,-.128,.026,.032,.008,brass)
   for(const k of sides)block(a,.05*k,.288,.066,.014,.119,.026,0x6d4337)
 }
}
export function ground(c,trees=true){
 const geo=new T.PlaneGeometry(88,88,65,65).rotateX(-pi/2).toNonIndexed(),a=[]
 const color=new T.Color()
 for(let j=0;j<geo.attributes.position.count;j+=3){
   color.set(0x9cc756).multiplyScalar(.92+random()*.119)
   for(let v=0;v<3;v++)a.push(...color.toArray())
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(a,3))
 c.add(geo,meadow,0,-.025,0)
 if(!trees)return
 for(let j=0;j<540;j++){
    const x=random()*66-33,z=random()*66-33
    if(Math.abs(x)<20.5&&z<19.84&&z> -21)continue
    if(Math.abs(x+1.65)<1.75||Math.abs(z+4.66)<1.47)continue
    tree(c,x,z,.62+random()*.76,true)
 }
}
function car(c,x,z,angle){
 const a=c.at(x,0,z,angle)
 const col=pick([0x425570,0xc85230,0x93acbc,0xeeaa26,0xece8d1,0x467bb7])
 a.box(.508,.207,.983,col,0,.218,0,{r:.054})
 block(a,0,.352,-.052,.443,.174,.601,pane)
 block(a,0,.435,-.057,.431,.055,.506,col)
 for(const k of sides){
   block(a,k*.154,.24,.494,.128,.074,.022,light)
   for(const t of sides)pole(a,k*.237,.144,t*.317,.097,.077,dark,{rz:pi/2})
 }
}
function roads(c){
 for(let j=0;j<4;j++){
   const a=c.at(0,0,0,j*pi/2),z=[17.8,18,-19.35,-18.36][j]
   const mid=Math.abs(z)
   block(a,0,.002,mid,78,.032,2.41,0x70737d)
   for(let k=-23;k<23;k++)block(a,k*1.524,.029,mid,.804,.018,.057,white)
   for(const k of sides){
     block(a,0,.017,mid+k*1.27,78,.031,.185,0xd3c3ae)
     block(a,0,.029,mid+k*1.063,78,.011,.048,white)
   }
   for(let k=-3;k<=3;k++){
     const x=k*5+.89*random()
     car(a,x,mid+(k%2?.576:-.576),k%2?pi/2:-pi/2)
   }
   for(let pair of [-13.52,-1.65,11.1])for(let k=-6;k<=6;k++)block(a,pair,.048,mid+.172*k,1.213,.009,.094,white)
 }
 for(let [x,z] of [[-14.17,-14.45],[13.972,-13.927]]){
   block(c,x,.004,z,4.826,.026,5.17,0x757882)
   for(let s of sides)for(let i=0;i<8;i++){
     block(c,x+s*1.535,.022,z+(i-3.5)*.67,1.56,.01,.034,white)
     if(i!==7&&random()>.34)car(c,x+s*1.556,z+(i-3)*.67,s*pi/2)
   }
 }
}
const pitch=0x5f9d49
function fence(c,w,d,h){
 const frame=mat(0x374b4b,{transparent:true,opacity:.082,depthWrite:false,side:T.DoubleSide})
 for(const k of sides)for(let j=0;j<2;j++){
   const a=c.at(j?w*k/2:0,0,j?0:d*k/2,j?pi/2:0)
   const l=j?d:w,n=Math.ceil(l/1.26)
   block(a,0,h/2,0,l,h,.017,frame)
   for(let i=0;i<=n;i++)pole(a,(i/n-.5)*l,h*.5,0,.017,h,iron)
   block(a,0,h,0,l,.027,.023,iron)
 }
}
function field(c){
 const a=c.at(-2.782,0,-14.22),w=11.89,d=6.258
 block(a,0,.017,0,w,.04,d,pitch)
 for(let j=0;j<10;j++)block(a,-w*.45+j*w/10,.041,0,w/10,.01,d,j%2?0x77b746:0x90bf52)
 const mark=(x,z,len,dep)=>block(a,x,.064,z,len,.016,dep,white)
 mark(0,0,.046,5.41)
 a.torus(.858,.024,white,0,.07,0,{rx:pi/2,n:38})
 for(let k of sides){
   mark(0,k*2.707,10.82,.053);mark(k*5.399,0,.052,5.416)
   mark(k*3.989,0,.05,2.858)
   for(let s of sides){
     mark(k*4.693,s*1.409,1.434,.044)
     pole(a,k*5.392,.336,s*.576,.038,.57,white)
     a.rod([k*5.392,.604,s*.576],[5.81*k,.067,s*.576],.021,white)
   }
   for(let v=0;v<8;v++)a.rod([k*5.392,.604,.576-v*.163],[5.81*k,.067,.576-v*.163],.009,white)
   block(a,k*5.392,.609,0,.061,.06,1.22,white)
   for(let j=0;j<3;j++)block(a,k*3.036,j*.173+.104,-3.542-j*.303,3,.201,.316,sandstone)
   for(let s of sides){
     const x=k*4.257,z=s*3.243
     pole(a,x,.978,z,.032,1.964,iron)
     block(a,x,1.936,z,.678,.353,.107,iron)
     for(let l=-1;l<2;l++)for(const y of [1.848,2.025])block(a,x+l*.209,y,z+.057,.145,.105,.041,white)
   }
 }
 fence(a,w,d,.884)
 for(const j of [0,1]){
   const b=c.at(7.008,0,-15.614+j*4.318)
   block(b,0,0,0,6.942,.083,4.012,j?0xd88950:0xcb7454)
   fence(b,6.942,4.012,1.157)
   for(const s of sides){
     const cx=1.69*s
     if(!j)block(b,cx,.06,0,2.879,.035,3.637,0x6faf74)
     for(const t of sides){
       block(b,cx,.09,1.72*t,2.748,.015,.043,white)
       block(b,cx+t*1.366,.09,0,.043,.015,3.443,white)
       if(!j)block(b,cx+t*1.124,.097,0,.029,.015,3.443,white)
     }
     if(!j){
       block(b,cx,.216,0,2.787,.255,.022,iron)
       block(b,cx,.346,0,2.812,.027,.027,white)
       block(b,cx,.092,0,.03,.015,2.739,white)
     }else{
       b.torus(.613,.019,white,cx,.093,0,{rx:pi/2})
       pole(b,3*s,.624,0,.049,1.23,iron)
       block(b,s*2.865,1.17,0,.062,.501,.776,white)
       b.torus(.172,.024,0xe94228,2.65*s,1.089,0,{rx:pi/2})
     }
   }
 }
}
export function fountain(c,root,center=pool){
 const [x,z]=center,b=c.at(x,0,z)
 b.cyl(2.12,2.16,.064,0xc4ad97,0,.038,0,{n:32})
 b.cyl(1.914,1.94,.051,0xe1d0ba,0,.09,0,{n:32})
 for(const [r,y,col] of [[1.216,.152,shade],[1.117,.229,sandstone],[1.026,.32,light],[.946,.36,mint]])
 b.cyl(r,r,.13,col,0,y,0,{n:40})
 b.torus(1.054,.077,light,0,.42,0,{rx:pi/2,n:40})
 b.lathe([[.345,.402],[.371,.487],[.194,.59],[.142,.88],[.481,.98],[.522,1.096],[.119,1.105],[.082,1.291]],light,0,0,0)
 b.cyl(.479,.479,.027,mint,0,1.105,0)
 const spray=group(root,x,0,z)
 for(let j=0;j<12;j++){
   const a=j*pi/6
   const pts=Array.from({length:9},(_,k)=>{
     const u=k/8,r=.451+.285*u
     return [r*Math.cos(a),1.108+.14*u-.823*u*u,r*Math.sin(a)]
   })
   tube(b,pts,.016,0x90eced,9)
   const bead=live(spray,new T.SphereGeometry(.035,6,5),0xc7fcf9)
   bead.userData.a=a
 }
 tube(b,[[0,1.201,0],[.022,1.452,0],[0,1.657,.031]],.038,0x9af8ff,9)
 return t=>spray.children.forEach((o,j)=>{
   const a=o.userData.a,u=(t*1.45+j*.32)%1,r=.466+.283*u
   o.position.set(r*Math.cos(a),1.118+.14*u-.823*u*u,r*Math.sin(a))
 })
}
export const bank=(x)=>13.51+.463*Math.sin(x*.616)+.362*Math.sin(x*.339)
export const riverWidth=x=>Math.sqrt(Math.max(0,1-((x+4.02)/12.2)**6))*(2.064+.294*Math.cos(x*.73))
function pond(c){
 for(const [n,y,col] of [[.43,.021,0xdbba78],[.12,.059,0x70c9b5],[0,.074,0x409faa],[-.519,.084,0x3892aa]]){
   const pts=[]
   for(let s of sides)for(let j=0;j<=100;j++){
     const u=pi*j/100,x=-4.02+12.2*s*Math.cos(u)
     pts.push(new T.Vector2(x,-bank(x)+s*Math.max(.024,riverWidth(x)+n*Math.sin(u))))
   }
   c.add(new T.ShapeGeometry(new T.Shape(pts)),n>.2?col:surface(col),0,y,0,{rx:-pi/2})
 }
 for(let j=0;j<103;j++){
   const x=random()*23.41-15.78,z=bank(x)+riverWidth(x)*(random()*1.65-.835)
   c.blob(.076+.182*random(),j%3?0x5cbec1:0x98dfd5,x,.091,z,{sy:.024,sz:.174})
 }
 for(let j=0;j<25;j++){
   const x=random()*23.29-15.66
   if(Math.abs(x+1.65)<1.83)continue
   const s=j%2?1:-1
   const z=bank(x)+s*riverWidth(x)
   c.blob(.111+.319*random(),pick([0x857971,0x998d75,0xb5ad97]),x,.067,z,{sy:.69})
 }
 const b=c.at(-1.65,0,13.276)
 for(let j=0;j<28;j++){
   const z=(j-13.5)*.229
   const h=.09+.488*Math.cos(z*.49)
   block(b,0,h-.093,z,1.741,.207,.24,footpath,{rx:.239*Math.sin(z*.49)})
   for(let s of sides){
     block(b,s*.861,h+.081,z,.16,.422,.247,sandstone,{rx:.239*Math.sin(z*.49)})
     block(b,s*.861,h+.304,z,.205,.085,.247,light,{rx:.239*Math.sin(z*.49)})
     if(Math.abs(z)>1.719)block(b,s*.762,h*.43,z,.297,h,.274,shade)
   }
 }
}
export function quad({c,root}){
 ground(c);roads(c);field(c);pond(c)
 for(const [i,[x,z,w,d,h,m,style]] of buildings.entries()){
   const yaw=[6,9].includes(i)?pi/2:0
   if(!i)library(c.at(x,0,z))
   else hall(c.at(x,0,z,yaw),yaw?d:w,yaw?w:d,h,m,style)
 }
 clockTower(c.at(6.548,0,-6.832))
 const walkway=(x,z,X,Z,width=.87)=>path(c,x,z,X,Z,width,footpath,.035,.057)
 for(const z of [-10.459,-5.32,2.72,10.28])walkway(-17.12,z,8.129,z)
 for(const x of [-8.217,4.489,8.049])walkway(x,-10.678,x,10.598)
 walkway(-1.65,-10.87,-1.65,-3.798)
 walkway(-1.65,1.366,-1.65,10.78,1.504)
 walkway(-17.11,6.4,8.121,6.4)
 for(const s of sides){
   for(const x of [-8.217,4.489])walkway(-1.65,6.4,x,6.4+s*3.738,.598)
   for(let z of [2.978,9.845])hedge(c,-1.65+1.89*s,z,-1.65+s*4.66,z)
   for(let x of [-7.741,3.966])hedge(c,x,6.4+s*1.039,x,6.4+s*2.326)
   for(let j=0;j<2;j++){
     bench(c,-1.65+s*2.928,6.4+(j*2-1)*.698,j?0:pi)
     lightpost(c,-1.65+s*1.876,6.4+(j*2-1)*1.241)
   }
   bench(c,-1.65+s*3.031,.893)
   lightpost(c,-1.65+s*2.167,1.351)
 }
 for(let x of [-12,-3.93,12.149])walkway(x,-7.498,x,-4.934,1.198)
 for(let z of [-4.77,3.354,9.615])walkway(8,z,16.966,z)
 for(let x of [10.433,12.286])walkway(x,-5.681,x,-.12)
 for(const [x,z] of [[-13.58,7.043],[-13,.001]])walkway(x,z,x,z+3.282,1.253)
 for(let k=0;k<4;k++){
   const r=1.004+k*.321,h=.16+k*.166
   const a=c.at(6.287,0,.036,-.62)
   for(let j=0;j<27;j++){
     const b=a.at(0,0,0,pi/2+(j+.5)*pi/27)
     block(b,0,h/2,r,.125*r,h,.335,k%2?sandstone:0xe2c491)
   }
 }
 for(const [x,z] of [[-16.833,-5.85],[-16.644,1.078],[-9.755,-4.66],[-7.216,-3.944],[-7.65,-.39],[-7.408,5.177],[-15.585,8.751],[-10.229,8.863],[-9.978,-6.12],[.133,-6.618],[2.091,-7.904],[3.011,-4.687],[3.877,-1.913],[4.484,1.146],[5.548,-3.228],[7.146,-3.889],[8.839,-8.011],[5.693,3.68],[6.372,7.657],[3.555,7.478],[2.104,10.979],[-5.996,10.977],[-8.452,11.21],[-13.239,11.05],[-14.33,15.853],[-5.766,15.882],[2.107,16.173],[7.176,15.884],[9.679,14.326]]){
   tree(c,x,z>15?Math.max(z,bank(x)+riverWidth(x)+.39):z,.637+random()*.508)
 }
 for(const x of [-8.862,5.097,7.525])for(const z of [-8.3,-4.26,4.06,8.971])lightpost(c,x,z)
 for(let i=0;i<54;i++){
   const z=pick([-5.32,2.72,10.28,6.4])+random()*.56-.28,x=random()*15-8
   if(Math.hypot(x+1.65,z-6.4)<2.23||Math.abs(x+1.65)<1.219)continue
   person(c,x,z,.8+random()*.279)
 }
 for(let [x,z] of [[-6.8,4.522],[-3.952,8.943],[1.025,4.376],[2.872,8.342],[5.522,7.51],[-7.434,-2.343],[-10.49,.452]]){
   for(let j=0;j<12;j++)flower(c,x+random()*.664,.109,z+random()*.48,.082,j)
 }
 return fountain(c,root)
}
