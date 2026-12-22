import {mat,canvasTexture} from 'kit'
// The easel, the print puzzle and the exhibition all use the same landscape.
export const palettes=[
 ['Apricot','#ff9260','#ffd69e','#ffefaf','#e56549','#aa4053','#472c55','#ea7771','#743a60','#29254b'],
 ['Lagoon','#37bbcb','#fff7c4','#ffe580','#379995','#156880','#194660','#69dbce','#328795','#133950'],
 ['Twilight','#704da2','#ffb4a4','#fff2d1','#b35b91','#674488','#2b2767','#b973aa','#583281','#211a52']
]
export const blankPrint=()=>({palette:0,sun:.674,boat:.39})
export function landscape(p,{palette,sun,boat},layer=2){
 const [,top,low,light,far,mid,near,surf,deep,dark]=palettes[palette]
 const x=sun*900,s=boat*900
 p.save();p.scale(p.canvas.width/900,p.canvas.height/600)
 function fade(y,z,a,b){
   const g=p.createLinearGradient(0,y,0,z);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function shape(fill,pts){
   p.fillStyle=fill;p.beginPath()
   for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
   p.closePath();p.fill()
 }
 function circle(fill,x,y,r){
   p.fillStyle=fill;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
 }
 let seed=493
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 p.fillStyle=fade(0,343,top,low);p.fillRect(0,0,900,600)
 circle(light+'45',x,161,116);circle(light,x,161,88)
 for(let j=0;j<26;j++){
   p.fillStyle=light+'66'
   const u=random()*960-80,y=46+random()*196
   p.fillRect(u,y,random()*111+27,1.3+random()*3)
 }
 shape(far,[0,256,127,178,171,226,225,196,318,268,406,223,513,281,737,183,788,242,899,147,904,396,0,397])
 shape(mid,[0,136,124,237,179,226,264,285,389,322,416,363,0,369])
 shape(mid,[900,201,791,283,737,264,648,301,590,294,463,354,901,369])
 p.fillStyle=fade(346,600,surf,deep);p.fillRect(0,346,900,254)
 for(let j=0;j<193;j++){
   const u=random()*900,y=random()*254+348
   p.fillStyle=j%2?light+'55':dark+'38'
   p.fillRect(u,y,5+random()*69,1+random()*3)
 }
 for(let j=0;j<26;j++){
   const u=x+Math.sin(j*5.73)*(24+j*.74),w=14+random()*60
   p.fillStyle=light+'af';p.fillRect(u-w/2,349+j*6.5,w,2+random()*3)
 }
 function pine(x,y,h,color){
   for(let i=0;i<3;i++){
     const w=h*(.116+i*.032),v=y-h+i*h*.217
     shape(color,[x,v,x-w,v+h*.496,x+w,v+h*.496])
   }
   p.fillStyle=color;p.fillRect(x-h*.013,y-h*.213,.026*h,h*.31)
 }
 for(let k of [-1,1]){
   p.save();if(k>0){p.translate(900,0);p.scale(-1,1)}
   shape(near,[0,225,93,275,143,294,201,348,292,362,0,367])
   for(let i=0;i<37;i++){
     const u=random()*215;pine(u,251+.506*u,19+random()*56,near)
   }
   shape(dark,[0,431,85,474,124,486,161,526,261,557,361,600,0,600])
   for(let i=0;i<22;i++){
     const u=random()*224;pine(u,471+.486*u,(.64+random())*(142-u*.501),dark)
   }
   p.restore()
 }
 p.strokeStyle=dark;p.lineWidth=4;p.lineCap='round'
 for(let j=0;j<5;j++){
   const u=(sun>.51?201:593)+j*32,v=102+Math.sin(j*4)*24,w=8+j%3*4
   p.beginPath();p.moveTo(u-w,v-5);p.quadraticCurveTo(u-4,v-6,u,v+3);p.quadraticCurveTo(u+4,v-6,u+w,v-6);p.stroke()
 }
 if(layer>=2){
   p.fillStyle=dark;p.fillRect(s-2,339,4,122)
   shape(light,[s+5,343,s+5,449,s+61,449])
   shape('#ffbc46',[s-7,363,s-7,448,s-52,448])
   shape('#f3443a',[s,341,s+27,347,s,354])
   shape(dark,[s-68,455,s+75,455,s+54,474,s-43,474])
   for(let j=0;j<5;j++){
     p.fillStyle=j%2?light+'a6':dark+'70'
     p.fillRect(s-57+j*8,478+8*j,114-16*j,4)
   }
 }
 // Scattered fibers across large flat colors keep the poster matte.
 for(let j=0;j<6500;j++){
   p.fillStyle=j%2?'#fff2':'#170d2420';p.fillRect(random()*900,random()*600,1+random()*2,1)
 }
 p.restore()
}
function picture(print){
 const map=canvasTexture(900,600,p=>landscape(p,print))
 return mat(0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.234,roughness:.88})
}
export const prints=palettes.map((_,i)=>picture({palette:i,sun:[.721,.437,.278][i],boat:[.403,.589,.705][i]}))
export const original=picture(blankPrint())
export function exhibit(print){
 landscape(original.map.image.getContext('2d'),print)
 original.map.needsUpdate=true
}
