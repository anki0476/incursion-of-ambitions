import {pi,letters,glow,pick} from 'studio'
import {block as B,pole as P,slab,sides,brass,light,iron,lamp} from 'stone'
import {table,awning,inset,pot,cup,wood,espresso,maroon,cream,apricot,terracotta,moss,ink,gold} from 'market'

export const meals=['Bao','Ramen','Rice']
export const counters=meals.map((title,n)=>{
 const x=(n-1)*4.97
 return {title,kind:'dish',x,z:-1.201,object:[x,-3.77,4.578,3.06],high:3.519}
})
const dining=[[-5.361,.531],[-5.348,3.137],[-2.808,1.862],[2.796,1.873],[5.279,.565],[5.313,3.202]]
export const fixtures=[
 [0,-3.917,15.7,3.524],[7.29,.882,.506,7.633],[-7.29,.882,.506,7.633],
 ...dining.map(([x,z])=>[x,z,1.849,1.849]),
 ...sides.flatMap(k=>[[k*4.374,5.285,6.42,.492],[k*1.639,4.705,.584,.584],[k*6.619,-1.763,.733,.733]])
]
const tile=[0xe6c290,0xffdfa8,0xf2d5ab,0xf4d398],glass=glow(0x79bdbd,.37)
const flavors=[terracotta,apricot,moss]
function plate(c,n){
 P(c,0,.032,0,.292,.064,cream)
 if(n===0){
   P(c,0,.087,0,.245,.093,wood)
   for(let j=0;j<3;j++){
     const a=j*pi*2/3
     c.blob(.113,0xffefd2,.124*Math.cos(a),.171,.124*Math.sin(a),{sy:.88})
     c.blob(.035,0xedc784,.124*Math.cos(a),.252,.124*Math.sin(a))
   }
 }else{
   c.cyl(.266,.142,.217,n===1?maroon:moss,0,.156,0,{n:18})
   c.cyl(.237,.237,.016,n===1?0xe68933:cream,0,.264,0,{n:18})
   for(let j=0;j<6;j++)c.blob(.058,[moss,gold,0xf37841][j%3],.141*Math.cos(j),.274,.138*Math.sin(j),{sy:.6})
   c.blob(.094,cream,-.07,.302,.029,{sy:.368})
   c.blob(.049,gold,-.07,.329,.029,{sy:.53})
   for(let k of sides)c.rod([.066,.272,k*.027],[.311,.669,k*.073],.016,wood)
 }
}
function shop(c,n){
 const flavor=flavors[n]
 B(c,0,1.892,-1.215,4.841,3.777,.222,flavor)
 B(c,0,1.727,-.944,4.471,2.368,.273,espresso)
 B(c,0,1.887,-.772,4.251,1.745,.093,ink)
 for(let s of sides){
   const x=s*2.254
   B(c,x,1.539,.297,.183,3.012,2.625,maroon)
   B(c,x,1.56,1.653,.156,3.094,.177,wood)
   B(c,x,.522,1.65,.244,1.053,.227,brass)
   for(let j=0;j<3;j++){
     const p=s*(.664+.438*j)
     P(c,p,1.759,-.488,.121,.432,[moss,terracotta,apricot][j])
     P(c,p,2.018,-.488,.082,.091,light)
     P(c,p,1.783,-.488,.124,.116,cream)
   }
 }
 B(c,0,1.465,-.531,4.372,.108,.413,wood)
 B(c,0,.482,1.3,4.433,.957,.581,flavor)
 for(let j=-9;j<=9;j++)B(c,j*.222,.465,1.606,.134,.809,.075,wood)
 B(c,0,.164,1.651,4.4,.191,.076,maroon)
 slab(c,0,.984,1.272,4.645,.172,.891,cream,.064)
 for(let k=-2;k<=2;k++)plate(c.at(k*.708,1.071,1.314),n)
 // Chef at the pass.
 const a=c.at(-.41,0,.427)
 P(a,0,1.114,0,.282,.751,cream)
 B(a,0,1.168,.251,.329,.411,.069,flavor)
 for(let s of sides)a.rod([s*.238,1.36,0],[s*.304,1.164,.315],.079,light)
 a.blob(.268,0xb87046,0,1.63,0)
 for(let s of sides)a.blob(.034,ink,s*.09,1.661,.242)
 P(a,0,1.892,0,.242,.193,cream)
 for(let j=-1;j<2;j++)a.blob(.161,cream,j*.149,2.02,0)
 B(c,0,2.728,.142,4.824,.186,3.188,espresso)
 for(let j=-9;j<=9;j++)B(c,j*.246,2.836,.116,.223,.055,3.13,wood)
 awning(c,0,2.707,1.688,4.749,flavor,17,.6)
 B(c,0,3.202,1.007,3.228,.856,.183,maroon)
 B(c,0,3.202,1.109,3.076,.716,.045,flavor)
 letters(c,meals[n].toUpperCase(),0,3.205,1.15,n===1?2.347:1.714,cream,.482,.055)
 for(const s of sides){
   P(c,s*1.703,2.438,.984,.019,.444,ink)
   c.blob(.143,lamp,s*1.703,2.18,.984,{sy:1.349})
 }
}
export function canteen(c){
 slab(c,0,-.538,0,15.819,1.011,11.297,maroon,.139)
 B(c,0,-.234,0,15.923,.092,11.391,brass)
 B(c,0,-.052,0,15.886,.112,11.341,espresso)
 for(let j=-14;j<=14;j++)for(let k=-10;k<=10;k++){
   const edge=Math.abs(j)===13||Math.abs(k)===9
   B(c,j*.541,.021,k*.536,.534,.038,.529,edge?0x43847c:pick(tile))
 }
 for(let j=0;j<3;j++)shop(c.at(counters[j].x,.044,-3.922),j)
 for(let s of sides){
   const a=c.at(s*7.56,0,0,-s*pi/2)
   const h=s<0?.591:3.639
   B(a,0,h/2,0,11.18,h,.456,0xe9bd87)
   B(a,0,.256,.26,11.209,.521,.166,maroon)
   B(a,0,h+.088,0,11.258,.199,.649,wood)
   if(s===1)for(let j=0;j<4;j++){
     const x=-1.871+2.117*j
     inset(a,1.691,2.244,x,2.048,.259,glass)
     B(a,x,2.048,.351,.059,2.268,.054,wood)
     B(a,x,2.453,.353,1.852,.059,.058,wood)
     pot(a,x,.045,.695,1.471)
   }
   B(c,s*4.476,.344,5.33,6.343,.656,.414,maroon)
   B(c,s*4.476,.699,5.343,6.421,.128,.486,wood)
   B(c,s*1.294,.791,5.338,.264,1.569,.346,espresso)
   c.blob(.168,lamp,s*1.294,1.628,5.338)
   pot(c,s*1.643,.056,4.721,1.274)
   pot(c,s*6.632,.052,-1.749,1.53)
   for(let j=0;j<3;j++)pot(c,s*(3.532+j*1.739),.774,5.321,.726)
 }
 for(const [x,z] of dining)table(c,x,z,null,3,.049,1.226)
 B(c,0,.072,4.292,2.296,.05,2.724,0x348d84)
 for(let s of sides)B(c,s*.99,.105,4.322,.048,.034,2.586,gold)
 for(let j=0;j<2;j++)for(let s of sides)B(c,s*.147,.112,4.822+j*.352,.397,.027,.088,cream,{ry:s*.534})
}
