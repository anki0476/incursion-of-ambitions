import * as T from 'three'
import {mat} from 'kit'
import {pi,tau,pick,random,letters,glow,plant} from 'studio'
import {pole,block,slab,face,sides,oak,shade,light,brass,iron,dark,lamp} from 'stone'
const wood=0x713d30,walnut=0x482539,clay=0xbb7751,ivory=0xffebbe,cream=0xffd197,cyan=0x36a6a1
const spines=[0x803545,0xd47c32,0x2e5367,0x35777b,0x368260,0x594667,0xc5523a,0xd19e58,0xcc5653,0x697f8e]
const gold=glow(0xffce65,.57),pages=0xffe4ac,green=glow(0x358751,.35)
const glass=mat(0x51bbbf,{emissive:0x98f4fc,emissiveIntensity:.62})
export const desks=[
 {x:-5.33,z:1.12,title:'Find sources',kind:'match',object:[-5.28,-.12,4.2,1.02],high:2.08},
 {x:-.31,z:-1.124,title:'Study notes',kind:'timing',object:[-.3,-2.631,4.23,1.76],high:1.27},
 {x:4.61,z:2.786,title:'Submit paper',kind:'sequence',object:[4.74,1.589,4.42,1.19],high:1.22},
 {x:0,z:5.15,title:'Exit library',kind:'exit',high:.42}
]
export const furniture=[...desks.slice(0,3).map(i=>i.object),[-5.31,-3.657,4.12,.837],[.5,-5.1,13.87,.82],[7.371,-.714,.891,8.845],[4.807,-2.79,3.08,1.34],[-5.53,3.51,2.947,1.16],[.16,-3.926,3.55,.58],[-2.52,.12,.63,.58],[4.743,.584,.62,.62]]
function shelves(c,w,h,n){
 block(c,0,h*.502,-.274,w,h,.154,walnut)
 for(let s of sides)block(c,s*(w-.106)/2,h*.5,0,.119,h,.686,wood)
 const step=(h-.164)/n
 for(let k=0;k<n;k++){
   const y=.098+k*step
   block(c,0,y,0,w,.073,.684,clay)
   let x=-w/2+.109
   while(x<w/2-.21){
     const d=.072+random()*.112,H=step*(.475+random()*.382),z=.049+random()*.055
     block(c,x+d/2,y+.04+H/2,z,d-.009,H,.373,pick(spines))
     if(random()>.33)block(c,x+d/2,y+.038+H*.698,z+.188,d-.017,.016,.008,cream)
     x+=d
   }
 }
 for(const x of [-w/6,w/6])block(c,x,h*.5,0,.059,h,.672,wood)
 slab(c,0,h-.013,0,w+.11,.15,.8,wood)
 block(c,0,h-.134,.331,w+.056,.045,.061,brass)
}
function arch(c){
 block(c,0,2.16,0,1.887,2.388,.122,wood)
 pole(c,0,3.33,.01,.938,.132,wood,{rx:pi/2})
 block(c,0,2.19,.081,1.62,2.23,.068,glass)
 c.cyl(.811,.811,.055,glass,0,3.298,.082,{rx:pi/2,n:40})
 for(const z of [2.078,2.678,3.274])block(c,0,z,.148,1.681,.046,.081,wood)
 for(let i=-1;i<=1;i++)block(c,i*.407,2.206,.145,.051,2.184,.064,wood)
 for(let j=1;j<6;j++){
   c.rod([0,3.284,.146],[Math.cos(j*pi/6)*.812,3.284+Math.sin(j*pi/6)*.812,.146],.026,wood)
 }
 c.torus(.875,.061,brass,0,3.311,.142,{n:32})
 block(c,0,1.052,.124,2.073,.133,.458,clay)
}
function books(c,x,y,z,n){
 for(let i=0;i<n;i++){
   const a=c.at(x,y+.087*i,z,random()*.42-.21)
   block(a,0,.043,0,.395,.071,.323,pages)
   for(let k of [.012,.074])block(a,0,k,0,.433,.023,.344,pick(spines))
   block(a,0,.041,-.162,.415,.082,.027,wood)
 }
}
function chair(c,x,z,ry){
 const a=c.at(x,0,z,ry)
 for(let s of sides)for(let k of sides)block(a,.244*s,.228,.23*k,.08,.472,.075,wood)
 slab(a,0,.508,0,.684,.173,.619,0x227166,.069)
 slab(a,0,.874,-.245,.69,.716,.125,wood,.051)
 slab(a,0,.928,-.186,.58,.478,.067,0x347865)
}
function lampstand(c,x,y,z){
 const b=c.at(x,y,z)
 pole(b,0,.032,0,.162,.061,brass)
 pole(b,0,.297,0,.028,.542,brass)
 slab(b,0,.545,0,.436,.199,.283,green,.079)
 block(b,0,.433,0,.369,.034,.198,gold)
 pole(b,.145,.36,.101,.009,.181,brass)
}
function table(c,w,d){
 for(const s of sides)for(const t of sides){
   block(c,s*(w*.5-.161),.43,t*(d*.5-.148),.121,.86,.128,wood)
 }
 block(c,0,.749,0,w-.176,.133,d-.16,wood)
 slab(c,0,.864,0,w,.143,d,oak)
}
function rug(c,x,z,w,d,col){
 block(c,x,.039,z,w,.022,d,col)
 for(const k of sides)for(let j of [.129,.219]){
   block(c,x,.056,z+k*(d*.5-j),w-.251,.016,.034,cream)
   block(c,x+k*(w*.5-j),.056,z,.039,.016,d-.252,cream)
 }
}
function pot(c,x,y,z,s=1){
 const a=c.at(x,y,z,0,s)
 a.cyl(.364,.249,.553,0xb35230,0,.28,0)
 a.cyl(.406,.406,.107,clay,0,.529,0)
 plant(a,0,.539,0,.779,14)
}
function medallion(c,x,y,z,r){
 const a=c.at(x,y,z,0,r)
 a.cyl(1,1,.146,wood,0,0,0,{rx:pi/2,n:36})
 a.cyl(.862,.862,.061,ivory,0,0,.085,{rx:pi/2,n:32})
 for(let i=0;i<12;i++)block(a,.706*Math.sin(i*pi/6),.706*Math.cos(i*pi/6),.122,.037,.169,.082,wood,{rz:-i*pi/6})
 a.rod([0,0,.164],[-.363,.14,.164],.043,dark);a.rod([0,0,.164],[.229,.582,.164],.032,dark)
}
export function readingRoom(c){
 slab(c,0,-.387,0,16.3,.71,11.79,walnut,.081)
 block(c,0,-.163,0,16.39,.069,11.857,brass)
 for(let i=0;i<33;i++){
   let a=-8
   while(a<7.98){
     const l=Math.min(8-a,2.361+random()*3.276)
     block(c,a+l/2,-.014,(i-16)*.347,l-.013,.073,.338,pick([0xc47b50,0xc88858,0xb97548,0xd19162]))
     a+=l
   }
 }
 for(let i=0;i<2;i++){
   const w=i?11.631:16.226,b=c.at(i?7.956:0,0,i?0:-5.587,i?-pi/2:0)
   block(b,0,2.253,0,w,4.619,.31,0xe5bc86)
   block(b,0,.531,.161,w,1.008,.11,wood)
   for(const y of [.19,1.014,4.482,4.689])block(b,0,y,.036,w+.16,.139,.508,wood)
   for(let j=0;j<=(i?4:6);j++){
     const x=(j/(i?4:6)-.5)*(w-.31)
     block(b,x,2.273,.221,.239,4.588,.248,wood)
     for(let y of [.282,1.135,3.486,4.273])block(b,x,y,.247,.312,.134,.344,clay)
     if(i?j%2===1:j===2||j===4)arch(b.at(x,0,.227))
   }
 }
 for(let x of [-5.24,0,5.24])shelves(c.at(x,0,-4.87),2.33,2.821,6)
 medallion(c,0,3.604,-5.14,.63)
 for(const x of [-5.264,5.264]){
   block(c,x,3.721,-5.142,.986,1.14,.043,0x15656a)
   face(c.at(x,3.15,-5.142),[[-.49,0],[.49,0],[0,-.295]],.078,0x15656a)
   letters(c,'A',x,3.663,-5.094,.543,gold,.628,.026)
 }
 for(let z of [-2.85,-.085,2.752])shelves(c.at(7.358,0,z,-pi/2),1.893,z<0?1.33:2,4)
 for(const s of sides){
   block(c,s*4.607,.224,5.678,6.91,.446,.161,wood)
   block(c,s*4.607,.462,5.678,6.943,.087,.237,clay)
   pole(c,s*1.245,.507,5.679,.133,1.028,brass)
   c.blob(.166,gold,s*1.245,1.087,5.677)
 }
 block(c,-7.971,.22,0,.169,.463,11.413,wood)
 block(c,-7.971,.454,0,.238,.064,11.431,clay)
 rug(c,0,3.375,2.365,4.579,0x983642)
 rug(c,-.31,-2.616,5.052,3.569,0x206569)
 rug(c,-5.188,-1.833,3.77,2.851,0x903a40)
 for(let z of [-3.62,-.136]){
   const b=c.at(-5.292,0,z)
   shelves(b,3.926,z< -1?2.172:1.584,z< -1?5:4)
   pot(b,-1.418,z< -1?2.235:1.653,0,.651)
   books(b,1.351,z< -1?2.241:1.649,0,3)
 }
 const study=c.at(-.311,0,-2.637)
 table(study,4.154,1.587)
 for(const x of [-1.399,0,1.399]){
   chair(study,x,-1.236,0)
   lampstand(study,x,.941,-.23)
   block(study,x,.951,.339,.858,.017,.54,0x1b685b)
   for(const k of sides){
     block(study,x+.18*k,.992,.349,.337,.05,.433,pages,{rz:.08*k})
     for(let q=0;q<5;q++)block(study,x+.186*k,1.022,.22+q*.059,.237,.01,.014,shade,{rz:.08*k})
   }
 }
 books(study,-.73,.94,-.162,2)
 books(study,.76,.94,.36,3)
 const desk=c.at(4.743,0,1.59)
 block(desk,0,.514,0,4.056,1.006,1.029,wood)
 slab(desk,0,1.065,0,4.31,.155,1.212,clay)
 for(let x of [-1.336,0,1.336]){
   block(desk,x,.565,.536,1.204,.76,.074,oak)
   block(desk,x,.57,.577,1.013,.592,.043,wood)
 }
 letters(desk,'SUBMIT',0,.55,.622,.923,gold,.145,.022)
 lampstand(desk,-1.65,1.142,-.031)
 books(desk,1.359,1.147,.184,5)
 books(desk,.764,1.147,-.161,2)
 block(desk,-.471,1.47,0,.739,.544,.094,iron)
 block(desk,-.471,1.464,.051,.622,.429,.025,glass)
 pole(desk,-.47,1.21,0,.058,.239,iron)
 chair(desk,.014,-.988,0)
 const globe=c.at(-5.611,0,3.651)
 table(globe,2.472,.942);books(globe,-.843,.936,.058,4)
 globe.blob(.481,0x348e96,.34,1.566,0,{detail:3})
 globe.torus(.563,.029,brass,.34,1.566,0,{ry:.79,n:40})
 for(let j=0;j<19;j++){
   const t=random()*tau,y=random()*.625-.297,r=Math.sqrt(.212-y*y)
   globe.blob(.115,0x92ac55,.34+r*Math.cos(t),1.566+y,r*Math.sin(t),{detail:0})
 }
 pole(globe,.34,1.041,0,.207,.199,brass)
 for(const [x,z] of [[-7.429,4.793],[-2.524,.12],[2.892,-4.56],[6.926,4.655],[6.791,-4.694]])pot(c,x,0,z)
 const extra=c.at(4.913,0,-2.909)
 table(extra,2.96,1.167)
 lampstand(extra,.714,.952,-.272)
 books(extra,-.76,.944,-.028,3)
 chair(extra,.133,-.87,0)
}
