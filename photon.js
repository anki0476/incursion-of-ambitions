import * as T from 'three'
import {mat,group,live,canvasTexture} from 'kit'
import {pi,tau,random,pick,glow} from 'studio'
import {block as B,pole as P,sides,slab} from 'stone'
import {solar,sign} from 'forum'
export const shell=0xc1cde5,porcelain=0xeee9fa,rim=0x93a5c5,shade=0x556582,ink=0x1d2c49,midnight=0x0c1832,blue=0x357ac8,
 cyan=glow(0x27e9ff,1.94),aqua=glow(0x48ffda,1.23),pink=glow(0xff499f,1.684),yellow=glow(0xffb558,1.71),ice=glow(0xa9edff,1.518),
 pane=mat(0x226fa1,{metalness:.24,roughness:.21,emissive:0x1064c5,emissiveIntensity:.175})
const hues=[0x18d5ed,0x3094ef,0x956cff,0xf047b3,0x47e4b9,0xff907a,0xffdc76]
const glass=hues.map(col=>mat(0x294670,{emissive:col,emissiveIntensity:.61,roughness:.317,metalness:.19}))
const screens=glass.map((m,j)=>{
 const map=canvasTexture(128,128,p=>{
   const g=p.createLinearGradient(0,0,0,128)
   g.addColorStop(0,'#494855');g.addColorStop(.6,'#ded7fa');g.addColorStop(1,'#9e8ba7')
   p.fillStyle=g;p.fillRect(0,0,128,128)
   for(let k=0;k<29;k++){
     p.fillStyle=k%2?'#fff5':'#1d113544'
     p.fillRect((k*41)%128,(k*31)%116,2+k*7%16,2+(k*3)%25)
   }
 })
 return mat(0x253956,{emissive:hues[j],emissiveMap:map,emissiveIntensity:.839,roughness:.314})
})
const haloMap=canvasTexture(128,128,p=>{
 const g=p.createRadialGradient(64,64,0,64,64,64)
 for(const [n,col] of [[0,'#fff'],[.18,'#fff8'],[.54,'#fff2'],[1,'#fff0']])g.addColorStop(n,col)
 p.fillStyle=g;p.fillRect(0,0,128,128)
})
const haloMats=new Map()
export function halo(c,x,y,z,w,h,m,flat=false){
 if(!haloMats.has(m))haloMats.set(m,new T.MeshBasicMaterial({map:haloMap,transparent:true,blending:T.AdditiveBlending,opacity:.48,color:m.color,depthWrite:false,side:T.DoubleSide}))
 c.add(new T.PlaneGeometry(w,h),haloMats.get(m),x,y,z,{rx:flat?-pi/2:0})
}
export function badge(c,title,x,y,z,w,h,m=cyan){
 const base=m===pink?0x762464:0x125280
 slab(c,x,y,z,w+.192,h+.146,.108,m,.047)
 sign(c,title,x,y,z+.037,w,h,base,false)
 halo(c,x,y,z+.125,w*1.375,h*2.043,m)
}
export function aircon(c,x,y,z){
 B(c,x,y+.13,z,.624,.268,.5,rim)
 B(c,x,y+.259,z,.635,.071,.547,shell)
 P(c,x,y+.314,z,.206,.048,ink)
 for(let j=-2;j<=2;j++)B(c,x+.061*j,y+.342,z,.021,.023,.263,shade)
 for(let j=0;j<3;j++)B(c,x,y+.059+.057*j,z+.257,.508,.027,.017,ink)
}
export function dish(c,x,y,z,s=1,r=0){
 const a=c.at(x,y,z,r,s)
 P(a,0,.065,0,.357,.133,shade)
 P(a,0,.331,0,.066,.497,ink)
 const g=new T.LatheGeometry([new T.Vector2(.01,-.181),new T.Vector2(.219,-.153),new T.Vector2(.407,-.08),new T.Vector2(.586,.081),new T.Vector2(.582,.119),new T.Vector2(.366,-.041),new T.Vector2(.204,-.112),new T.Vector2(.01,-.143)],24)
 a.add(g,porcelain,0,.746,0,{rx:.687,rz:.591})
 a.rod([0,.639,0],[-.332,1.047,.328],.025,rim)
 a.blob(.066,cyan,-.332,1.047,.328)
}
export function server(c,x,y,z,s=1){
 const a=c.at(x,y,z,0,s)
 B(a,0,.947,0,.845,1.894,.847,ink)
 for(let k=0;k<4;k++){
   const b=a.at(0,0,0,k*pi/2)
   B(b,0,1,.428,.625,1.564,.046,midnight)
   for(let j=0;j<10;j++)B(b,.02,.4+.135*j,.46,.453,.053,.019,j%4===2?glass[1]:glass[0])
   B(b,-.389,.976,.433,.064,1.881,.067,rim)
 }
 B(a,0,1.924,0,.909,.096,.925,shell)
 B(a,0,1.991,0,.684,.05,.692,shade)
}
function ribbon(c,w,h,x,y,z,colors,n){
 B(c,x,y,z,w,h,.079,ink)
 const step=(w-.035)/n
 for(let j=0;j<n;j++){
   const X=x+(j+.5-n/2)*step
   B(c,X,y,z+.043,step-.026,h-.069,.031,screens[colors[Math.floor(j*colors.length/n)]])
 }
}
export function entry(c,x,z,w=1.619){
 B(c,x,.766,z,w+.227,1.327,.122,rim)
 for(let s of sides){
   B(c,x+s*w*.25,.741,z+.072,w*.5-.046,1.111,.047,glass[6])
   B(c,x+s*.092,.784,z+.109,.035,.281,.026,ink)
   B(c,x+s*w*.578,.739,z+.127,.087,1.417,.178,shell)
 }
 B(c,x,1.365,z+.236,w+.331,.125,.515,porcelain)
 B(c,x,1.29,z+.49,w+.297,.023,.032,yellow)
 halo(c,x,.174,z+.515,3.861,2.524,yellow,true)
}
export function labBlock(c,w,d,floors=2,colors=[[0,0,1,2],[5,3,3,6],[4,1,3,2]],accent=cyan){
 const h=.296+floors*.862
 B(c,0,h/2,0,w,h,d,shell)
 B(c,0,.146,0,w+.091,.219,d+.089,shade)
 for(let k=0;k<4;k++){
   const a=c.at(0,0,0,k*pi/2),u=k%2?d:w,v=k%2?w:d
   for(let j=0;j<floors;j++){
     ribbon(a,u-.117,.59,0,.555+j*.862,v/2,colors[j%colors.length],Math.ceil(u/.366))
     B(a,0,.904+j*.862,v/2,u+.085,.096,.149,porcelain)
   }
   B(a,0,h+.018,v/2,u+.157,.058,.118,accent)
   B(a,0,h+.172,v/2,u+.154,.114,.139,porcelain)
 }
 B(c,0,h+.072,0,w+.147,.096,d+.145,shade)
 return h+.122
}
function oct(c,r,y,h,m){
 c.cyl(r,r,h,m,0,y,0,{n:8,ry:pi/8})
}
export function researchHub(c){
 const R=2.838,D=R*Math.cos(pi/8),W=2*R*Math.sin(pi/8)
 oct(c,R,.143,.286,rim)
 oct(c,R,1.897,3.355,shell)
 for(let k=0;k<8;k++){
   const a=c.at(0,0,0,pi*k/4)
   B(a,0,1.846,D,W,3.276,.091,shade)
   for(let n=0;n<3;n++){
     ribbon(a,W-.074,.798,0,.767+n*.824,D+.053,n===0?[3,3,5,5,2,0]:[2,3,2,0,1,0],6)
   }
   B(a,W/2,1.834,D,.122,3.45,.154,porcelain)
   if(!k){
     for(let j=0;j<4;j++){
       const r=.216-.049*j
       B(a,0,r*.5,D+.248+j*.148,2.258+j*.17,r,.399,rim)
     }
     entry(a,0,D+.16,1.413)
     badge(a,'AI RESEARCH LABS',0,3.109,D+.157,3.032,.468)
   }
 }
 oct(c,R+.132,3.581,.194,porcelain)
 oct(c,R+.17,3.489,.043,cyan)
 oct(c,R+.048,3.702,.138,shade)
 const radius=2.642,top=.724,y=3.739,h=1.086
 c.cyl(top,radius,h,pane,0,y+h/2,0,{n:8,ry:pi/8})
 for(let k=0;k<8;k++){
   const a=c.at(0,0,0,k*pi/4)
   const f=(t,s)=>{const r=radius+(top-radius)*t;return [s*r*Math.sin(pi/8),y+h*t+.019,r*Math.cos(pi/8)]}
   for(let j=-3;j<3;j++)a.rod(f(0,j/3),f(1,j/3),j===-3?.044:.012,j===-3?porcelain:rim)
   for(let j=0;j<=4;j++)a.rod(f(j/4,-1),f(j/4,1),.016,shell)
 }
 oct(c,.789,4.84,.094,cyan)
 for(let k of sides){
   const side=c.at(k*4.332,0,2.169,-k*pi/4)
   const h=labBlock(side,4.217,2.759,3,k<0?[[4,0,3,6],[0,2,0],[3,3,2]]:[[2,3,0,6],[1,2,0],[4,6,0]],k>0?cyan:pink)
   for(const s of sides)solar(side,0,h+.013,s*.643,3.698,1.065)
   dish(side,-k*1.511,h+.252,-.834,.698,k*.615)
   const back=c.at(k*4.562,0,-3.012,k*pi/4)
   const height=labBlock(back,3.021,2.997,3,[[3,0],[4,1],[0,1,2]],k<0?pink:cyan)
   dish(back,0,height,.385,1.185,k*.735)
   for(let j=-1;j<=1;j++)aircon(back,j*.821,height,-.758)
   const aux=c.at(k*6.448,0,-2.021,k*pi/4)
   const ah=labBlock(aux,1.781,2.385,2,[[3,3],[0,6]])
   for(let j=-1;j<=1;j++){
     P(aux,0,ah+.391,j*.708,.223,.771,steelShade)
     for(let s of sides)P(aux,0,ah+.401+.283*s,j*.708,.247,.057,rim)
   }
   const bridge=c.at(k*2.846,0,-1.394,k*pi/4)
   B(bridge,0,2.189,0,3.057,1.02,.827,ink)
   for(let s of sides){
     B(bridge,0,2.181+s*.467,0,3.125,.087,.926,porcelain)
     ribbon(bridge,2.952,.745,0,2.155,s*.435,[0,1,2,3],8)
   }
   P(c,k*5.452,1.401,1.69,.156,2.723,shade)
 }
}
const steelShade=0x7384a2
export function globe(root,x,y,z,s=1){
 const g=group(root,x,y,z)
 g.scale.setScalar(s)
 const surface=new T.MeshBasicMaterial({color:0x35baff,transparent:true,opacity:.412,depthWrite:false})
 live(g,new T.SphereGeometry(.638,28,18),surface)
 const lines=new T.MeshBasicMaterial({color:0x63d8ff,transparent:true,opacity:.384,wireframe:true,depthWrite:false})
 live(g,new T.SphereGeometry(.646,16,12),lines)
 live(g,new T.TorusGeometry(.656,.021,6,64),ice)
 const a=live(g,new T.TorusGeometry(.921,.017,6,64),pink,0,0,0,{rx:1.359,ry:.135})
 const b=live(g,new T.TorusGeometry(.822,.014,6,64),cyan,0,0,0,{rx:1.771,ry:.334})
 const core=live(g,new T.IcosahedronGeometry(.132,0),cyan)
 const particle=live(g,new T.SphereGeometry(.052,8,6),ice)
 return t=>{
   a.rotation.y=.526*Math.sin(t*1.241);a.rotation.x=1.461+.323*Math.cos(t)
   b.rotation.y=.658*Math.cos(t*.873);b.rotation.x=1.733+.221*Math.sin(t)
   particle.position.set(.823*Math.cos(t*1.62),.147*Math.sin(t*2.49),.787*Math.sin(t*1.62))
   core.rotation.y=t;g.position.y=y+.052*Math.sin(2.18*t)
   g.children[1].rotation.y=t*.212
 }
}
export function dome(c,r,m=pane){
 const half=new T.IcosahedronGeometry(r,1)
 const shellGeo=new T.BufferGeometry(),pos=half.attributes.position,pts=[]
 for(let j=0;j<pos.count;j+=3){
   if(Math.max(pos.getY(j),pos.getY(j+1),pos.getY(j+2))<0)continue
   for(let k=0;k<3;k++)pts.push(pos.getX(j+k),Math.max(0,pos.getY(j+k)),pos.getZ(j+k))
 }
 shellGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));shellGeo.computeVertexNormals()
 c.add(shellGeo,m,0,.062,0)
 const wire=new T.EdgesGeometry(shellGeo,3),p=wire.attributes.position
 for(let j=0;j<p.count;j+=2)c.rod([p.getX(j),p.getY(j)+.062,p.getZ(j)],[p.getX(j+1),p.getY(j+1)+.062,p.getZ(j+1)],.013,shell)
 c.cyl(r,r+.058,.157,rim,0,.114,0,{n:32})
 B(c,0,.371,r,.484,.721,.225,porcelain)
 B(c,0,.339,r+.125,.296,.638,.055,pink)
 halo(c,0,.129,r+.31,1.197,.967,pink,true)
}
