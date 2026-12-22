import * as T from 'three'
import {turf,willow,shrub} from 'groves'
import {finish} from 'forms'
import {mat,live,canvasTexture} from 'kit'
import {pi,tau,random,pick,glow} from 'studio'
import {block as B,pole as P,slab,path,sides,iron,brass} from 'stone'
import {tree,bench,person,hedge} from 'quad'
import {greenhouse,pot} from 'market'
import {gold,light,halo,pool,lights,oak,toast,slate,linen,walnut,residences,hallBlocks} from 'residences'
import {jetty,center,crossing,span,pond,pagoda} from 'moonwater'

const hearth=[5.789,-10.365],hut=[4.147,3.032],glass=[4.333,15.18]
const willows=[[-6.347,-3.686,1],[-6.933,7.626,1.103],[1.507,7.638,.877],[3.369,-4.777,.989]]
const trees=[[-11.163,-13],[-12.49,-10.954],[-13.97,-12.898],[11.942,-13.147],[9.892,-15.276],[7.728,-17.345],[15.731,-9.886],[-3.481,-18.212],[-.628,-18.31],[-17.837,12.772],[-14.833,14.213],[-14.84,-7.79],[-17.34,-5.91],[-9.561,13.39],[.233,16.576],[7.818,12.745],[9.936,14.498],[11.181,12.286],[15.539,10.047],[16.468,-1.253],[7.902,-12.677],[3.832,-12.637],[5.951,-13.346],[1.793,-8.079]]
const shrubs=[[1.971,1.017,6.116,1.017],[1.612,2.426,1.612,5.684],[1.515,8.795,6.834,8.795],[7.057,8.65,7.057,6.288],[3.185,-7.746,4.714,-7.746],[6.832,-7.746,8.263,-7.746],[2.756,-12.852,2.756,-9.61],[-18.701,-4.33,-18.701,-1.83],[-18.75,6.963,-14.252,6.963],[-9.218,6.69,-9.218,3.946],[2.361,17.118,6.631,17.118]]
const seats=[[-9.144,11.721,0],[-14.221,7.193,pi],[-6.699,-6.929,0],[8.825,-5.893,pi/2],[.664,13.386,pi/2],[5.482,-2.893,pi/2],[-8.319,.31,pi/2]]
const lamps=[[-15.024,8.133],[-9.571,8.174],[-7.424,4.808],[-7.652,-4.662],[-4.729,-6.446],[.451,-6.154],[3.318,-8.142],[8.424,-8.125],[9.463,-.246],[8.941,6.129],[8.139,10.123],[1.441,9.987],[1.112,14.271],[6.782,13.854],[-7.294,12.336],[-12.946,10.56],[-9.716,-8.206],[-12.875,-4.925]]
const fireside=Array.from({length:5},(_,j)=>{
 const a=(j+1)*pi/3+.099
 return [hearth[0]+Math.sin(a)*1.935,hearth[1]+Math.cos(a)*1.935,a+pi]
})
export const dormBlocks=[[-14.132,-11.771,3.028,.962],[10.47,14.483,2.856,1.392],[2.223,-10.916,1.322,1.959],...hallBlocks,[...glass,4.68,2.813],[...hut,2.281,2.141],[...hearth,1.335,1.329],
 [-3.509,-11.727,4.882,4.771],[-12.43,-.587,3.211,1.051],[-16.454,5.029,2.94,2.397],
 [10.168,-4.187,1.629,2.037],[10.455,5.363,1.741,2.036],[-18.728,1.311,1.459,1.987],
 ...[...trees,...willows,...lamps].map(([x,z])=>[x,z,.218,.217]),
 ...[...seats,...fireside].map(([x,z,r])=>[x,z,.435+.956*Math.abs(Math.cos(r)),.435+.956*Math.abs(Math.sin(r))]),
 ...shrubs.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,.27+Math.abs(x-u),.27+Math.abs(z-v)]),
 ...sides.flatMap(k=>[[jetty+k*1.964,-1.528,.177,3.982],[jetty+k*1.383,-3.472,1.156,.16],[jetty+k*.817,-4.93,.107,2.916],[center+k*.041,crossing+1.047*k,span*2+.121,.191]]),
 [jetty,.41,4,.118],[-10.921,1.124,.411,1.932],[-12.961,15.619,1.429,2.21], [2.003,2.336,.935,.935],[5.892,4.033,.76,.764],[3.746,6.359,.989,.972],[5.939,7.298,.586,.581],[2.119,4.816,.615,.611],[17.99,2.689,2.214,7.121]]
export const dormSpawn=[-7.943,9.474]
export const dormSites=[
 {title:'Enter dorm',kind:'residence',x:-11.745,z:8.187,object:[-11.745,5.013,4.021,2.688],high:4.332},
 {title:'Pavilion',kind:'meditate',x:jetty,z:-1.271,object:[jetty,-1.523,4.147,4.039],high:3.309,shot:2},
 {title:'Campfire',kind:'fire',x:hearth[0],z:hearth[1]+1.171,object:[...hearth,2.991,2.943],high:1.41,shot:3}]
function arch(c,x,z,n){
 const a=c.at(x,0,z),h=n%3===0?1.874:.625
 P(a,0,h/2,0,.048,h,iron)
 P(a,0,.169,0,.082,.333,iron)
 P(a,0,h-.279,0,.073,.058,brass)
 P(a,0,h-.12,0,.079,.242,light)
 a.cone(.148,.151,iron,0,h+.062,0,{n:6})
 halo(a,0,h-.084,0,.791)
 pool(a,0,.078,0,2.685)
}
function fire(c,root){
 const [x,z]=hearth,a=c.at(x,0,z)
 a.cyl(2.488,2.493,.038,0xc7ae8a,0,.024,0,{n:36})
 for(let j=0;j<14;j++){
   const t=j*tau/14
   a.blob(.161,0x746766,.594*Math.sin(t),.151,.594*Math.cos(t),{sy:.79})
 }
 P(a,0,.138,0,.533,.109,0x442b2a)
 for(let j=0;j<8;j++)a.rod([.481*Math.sin(j*2.413),.206,.481*Math.cos(j*2.413)],[0,.526,0],.088,oak)
 pool(a,0,.082,0,5.024);halo(a,0,.646,0,2.388)
 const reds=[glow(0xff6921,2.32),glow(0xffb321,2.258),light]
 const flames=Array.from({length:11},(_,i)=>live(root,new T.ConeGeometry(.153,.665,6),reds[i%3],x+.212*Math.cos(i*2.4),.495,z+.202*Math.sin(i*2.4)))
 const sparks=Array.from({length:17},()=>live(root,new T.IcosahedronGeometry(.023),gold))
 for(const [u,v,r] of fireside)bench(c.at(u,0,v,r,1.427),0,0)
 for(let k of sides){
   const dot=a.at(k*1.362,.033,-.35)
   person(dot,0,0,1.443)
   lights(a.at(k*1.213,0,-2.378,k*.399),2.594,2.18,.31,7)
   P(a,k*2.447,1.119,-2.884,.036,2.226,oak)
 }
 P(a,0,1.119,-1.907,.036,2.226,oak)
 const flame=new T.PointLight(0xff8426,3.822,5.739,1.82)
 flame.position.set(x,.847,z);root.add(flame)
 return t=>{
   flame.intensity=3.356+.476*Math.sin(14*t)+.446*Math.sin(8.8*t)
   flames.forEach((g,i)=>{
     const s=.91+.312*Math.sin(7*t+i)+.299*Math.cos(11*t+2*i)
     g.scale.y=s;g.position.y=.339+.26*s;g.rotation.z=.27*Math.sin(i+t*5)
   })
   sparks.forEach((g,i)=>{
     const u=(t*.684+i*.647)%1
     g.position.set(x+.19*Math.cos(24*i)+.192*Math.sin(t*3+i)*u,.58+u*1.421,z+Math.sin(i*3)*.294)
     g.scale.setScalar(1-u)
   })
 }
}
function gravel(c){
 const a=c.at(4.287,0,4.831)
 B(a,0,.024,0,5.615,.051,7.299,0xd5c6a7)
 for(const [x,z,r] of [[2.003,2.336,.56],[5.892,4.033,.372],[3.746,6.359,.523],[5.939,7.298,.32],[2.119,4.816,.329]]){
   for(let j=0;j<6;j++)c.torus(r+.119+j*.1,.018,0xb1a188,x,.062,z,{rx:pi/2,n:39})
   c.blob(r,0x718080,x,.119,z,{sy:1.652,detail:0})
   c.blob(r*.85,0x66804e,x+.32,.103,z+.16,{sy:.562})
 }
 const b=c.at(hut[0],.156,hut[1])
 B(b,0,0,0,2.143,.206,2.141,toast)
 pagoda(b,1.637,1.635,1.292)
 slab(b,0,.112,0,1.56,.045,1.56,linen)
 pool(b,0,.15,0,2.801)
 P(b,0,.263,0,.176,.263,light)
}
function pavement(c){
 const stone=finish(0xffffff,`
   float moss=fleck(plane*.93)+valueN(plane*21.)*.136;
   diffuseColor.rgb*=.75+valueN(plane*31.)*.204+moss*.229;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.158,.233,.074),.638*smoothstep(.737,.861,moss));
   `,{map:canvasTexture(512,512,p=>{
   p.fillStyle='#ad9b88';p.fillRect(0,0,512,512)
   for(let j=0;j<32;j++)for(let k=-1;k<16;k++){
     p.fillStyle=pick(['#d4c7b8','#d2c8b9','#c6beb5','#cdbfaf','#d6c9b6'])
     p.fillRect(k*32+j%2*16,16*j,31,15)
   }
 })})
 stone.map.wrapS=stone.map.wrapT=T.RepeatWrapping
 const walks=[
 [-19.376,8.095,-7.454,8.095],[-7.64,11.514,-7.64,-7.118],[-7.697,-6.854,9.093,-6.854],
 [-7.073,10.672,center-span,10.672],[center+span,10.672,10.762,10.672],
 [8.533,10.374,8.533,-13.365],[-7.126,10.674,-8.233,10.674],[-11.745,6.355,-11.745,8.284],
 [jetty,-8.52,jetty,-5.172],[5.789,-10.128,5.789,-6.813],[8.533,-4.187,11.661,-4.187],[8.533,5.363,11.744,5.363],
 [8.498,-.441,3.474,-.441],[2.98,10.672,2.98,13.926],[.814,10.643,.814,19.087],[.718,12.892,8.506,12.892],
 [-7.64,-4.833,-19.282,-4.833],[-8.007,10.608,-13.531,10.608],[-12.969,10.608,-12.969,14.29],
 [-10.164,-6.798,-10.164,-15.781],[-10.164,-6.813,-7.644,-6.813]]
 for(let j=0;j<walks.length;j++){
   const [x,z,u,v]=walks[j],w=(j<6?1.544:1.042)+Math.abs(x-u),d=(j<6?1.544:1.042)+Math.abs(z-v)
   const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/6.413,uv.getY(i)*d/6.413)
   c.add(geo,stone,(x+u)/2,.031+.00066*j,(z+v)/2,{rx:-pi/2})
 }
}
function outskirts(c){
 B(c,0,-.156,0,211,.278,211,turf)
 for(const k of sides){
   for(let j=0;j<2;j++){
     const a=c.at(0,0,0,j*pi/2)
     B(a,0,-.012,k*20.771,205,.042,2.513,0x475562)
     for(let s of sides)B(a,0,.011,k*20.771+s*1.271,205,.071,.158,0xa69e8f)
   }
 }
 B(c,17.55,.023,2.886,3.547,.064,7.937,0x4a5561)
 for(let j=0;j<8;j++)B(c,17.85,.064,-.615+1.024*j,2.842,.012,.032,linen)
 for(let j=0;j<3;j++){
   const a=c.at(18.167,.102,-.139+1.024*(j===0?0:j+3))
   slab(a,0,.263,0,1.759,.361,.807,[0xac5547,0x939da8,0x476078][j],.093)
   slab(a,.075,.527,0,.981,.33,.726,iron,.123)
   B(a,.075,.681,0,.836,.059,.699,trimColor)
   for(let s of sides)for(let k of sides)P(a,s*.563,.169,k*.395,.151,.107,iron,{rx:pi/2})
 }
 for(let j=0;j<764;j++){
   const x=random()*100-50,z=random()*100-50,b=Math.max(Math.abs(x),Math.abs(z))
   if(b<22.191||Math.abs(Math.abs(x)-20.771)<1.62||Math.abs(Math.abs(z)-20.771)<1.62)continue
   tree(c,x,z,.693+random()*.634,j%4!==1)
 }
}
const trimColor=0x95a5ae
function gardens(c){
 // Small flowering borders around the entries and the far end of the lake.
 for(const [x,z,count] of [[3.017,-3.113,5],[3.122,-5.099,7],[1.679,16.804,10],[-17.527,6.581,7],[-11.78,12.541,8],[-9.094,17.956,8],[-5.988,17.158,6],[2.184,-17.638,6],[8.838,16.229,5],[1.96,13.509,6],[5.469,13.464,5],[-.718,-7.753,4],[11.162,10.14,6]]){
   for(let j=0;j<count;j++){
     const u=x+j*.384,v=z+.169*Math.sin(j*3.84),h=.176+.184*random()
     shrub(c,u,.126,v,h*1.16,random()<.54?'teal':'spring')
     for(let f=0;f<3;f++)c.blob(.046,pick([0xe9868d,0xffdd9d,0xe7c7be]),u+.103*Math.sin(f*2),.114+h*.831,v+.102*Math.cos(f*2),{detail:0})
   }
 }
 for(let j=0;j<144;j++){
   const x=random()*50-25,z=random()*50-25
   if(Math.max(Math.abs(x),Math.abs(z))<22.43)continue
   shrub(c,x,.067,z,.104+random()*.29,random()<.56?'teal':'spring')
 }
 // Bicycles parked beside the courtyard.
 for(let j=0;j<3;j++){
   const a=c.at(2.223,-.031,-11.592+j*.677,.233)
   for(let k of sides){
     a.torus(.242,.03,iron,k*.418,.282,0,{n:18})
     for(let s=0;s<6;s++)a.rod([k*.418,.282,0],[k*.418+.239*Math.cos(s*pi/3),.282+.239*Math.sin(s*pi/3),0],.006,trimColor)
     a.rod([k*.418,.282,0],[k*.226,.663,0],.022,slate)
     a.rod([0,.277,0],[k*.226,.662,0],.022,slate)
   }
   a.rod([-.395,.282,0],[0,.279,0],.02,slate)
   a.rod([-.226,.646,0],[.226,.646,0],.024,slate)
   B(a,-.226,.71,0,.231,.054,.097,walnut)
   B(a,.23,.731,0,.043,.125,.041,iron)
   B(a,.23,.799,0,.061,.047,.416,iron)
 }
 for(const [x,z,r] of [[-14.132,-11.771,-.268],[10.47,14.483,.411]]){
   const a=c.at(x,0,z,r)
   for(let k of sides)P(a,k*1.534,.579,0,.077,1.219,oak)
   for(let j=-5;j<=5;j++){
     const col=j%2?0xcc9352:0xe6bb85
     const at=t=>[t*1.534,.421+.647*t*t+.006*j*j,.069*j*(1-t*t)]
     for(let n=-10;n<10;n++)a.rod(at(n*.1),at((n+1)*.1),.04,col)
   }
 }
}

export function dormitory(c,root){
 outskirts(c);pavement(c);residences(c)
 gravel(c);greenhouse(c.at(glass[0],.035,glass[1],0,1.092))
 pool(c,glass[0],.256,glass[1],5.189,3.244)
 for(let j=-1;j<=1;j++){P(c,glass[0]+j*1.197,1.937,glass[1],.099,.17,light);halo(c,glass[0]+j*1.197,1.937,glass[1],1.238)}
 for(const [x,z] of trees)tree(c,x,z,1.077+random()*.311)
 for(const [x,z,h] of willows)willow(c,x,z,h)
 for(const p of shrubs)hedge(c,...p,.331)
 for(const [x,z,r] of seats)bench(c.at(x,0,z,r,1.399),0,0)
 lamps.forEach(([x,z],j)=>arch(c,x,z,j))
 const dock=c.at(-12.96,.249,14.684)
 for(let j=0;j<13;j++)B(dock,0,-.061,j*.171,1.42,.131,.162,toast)
 for(let k of sides)for(let s of [0,2.012])P(dock,k*.724,-.081,s,.067,.616,walnut)
 person(dock,0,1.945,1.549)
 for(let s of sides)for(let j=0;j<5;j++){
   const x=-10.88+j*.655,z=4.162*s-.391
   if(s===-1)c.blob(.24,0x446642,x,.19,z)
 }
 const flicker=fire(c,root),wave=pond(c,root)
 gardens(c)
 return t=>{flicker(t);wave(t)}
}
export const dormViews=[
 {name:'Dorm Planet',scene:'dormitory',camera:[[-75.99,62.349,76.01],[0,0,0],9.935,1.768],portrait:[[-64,74,64],[0,.406,0],14.12,1.276]},
 {name:'Maple Hall',scene:'dormitory',camera:[[-22.783,10.413,16.25],[-13.478,1.717,2.132],28.76,1.458]},
 {name:'Pond pavilion',scene:'dormitory',camera:[[-7.517,3.168,5.841],[-3.225,1.459,-1.434],29.527,1.454]},
 {name:'By the fire',scene:'dormitory',camera:[[3.627,4.562,-3.337],[5.766,.583,-10.419],35.751,1.423]},
 {name:'Lantern bridge',scene:'dormitory',camera:[[-10.279,5.762,18.537],[-3.707,.619,10.688],27.432,1.46]},
 {name:'Rooftop telescope',scene:'dormitory',camera:[[6.312,8.467,2.113],[12.718,3.377,-4.242],29.774,1.415]},
 {name:'Your room',scene:'bedroom',room:true,camera:[[-10.431,21.492,26.115],[0,.951,.065],27.712,1.322]},
 {name:'Moonlight',scene:'bedroom',room:true,camera:[[.281,4.284,3.829],[-3.48,1.467,-2.471],38.331,1.375]},
 {name:'Conservatory',scene:'dormitory',camera:[[-2.448,4.861,19.512],[4.421,1.139,15.128],31.914,1.445]}]
