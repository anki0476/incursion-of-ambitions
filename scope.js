// An offline orbital display. Each world is a spinning sphere with a front-facing
// graticule and a seeded field of surface samples projected in three dimensions.
import {approach} from 'orbit'
const tau=Math.PI*2,{sin,cos,min,max,sqrt}=Math
const mix=(a,b,t)=>a+(b-a)*t
function ramp(t,a,b){
 const f=max(0,min(1,(t-a)/(b-a)))
 return f*f*(3-2*f)
}
const gold='#ffaf50',hot='#ff6145',ice='#88eeff'
const maps=new Map()
function continents(seed){
 if(maps.has(seed))return maps.get(seed)
 const points=[]
 const field=(x,y,z)=>sin(x*6.3+seed*3.74+2*sin(z*5))+cos(y*7.3+seed+sin(9*x))*.88+
    sin(z*8.33+3*y+seed*2)*.91+.36*sin(x*23+z*13)+.26*cos(z*31-y*18+seed)
 for(let j=0;j<87;j++){
   const phi=(j/87-.5)*Math.PI,y=sin(phi),r=cos(phi)
   for(let n=0;n<Math.floor(177*r);n++){
     const a=tau*(n+.5*(j%2))/Math.floor(177*r),x=r*sin(a),z=r*cos(a)
     const h=field(x,y,z)
     if(h>.46)points.push([x,y,z,h<.85?2:h>1.96?1:0])
   }
 }
 maps.set(seed,points)
 return points
}
function wash(g,x,y,r,stops){
 const v=g.createRadialGradient(x,y,0,x,y,r)
 for(let [u,col] of stops)v.addColorStop(u,col)
 g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)
}
function line(g,x,y,u,v,col,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function ellipse(g,x,y,a,b,col,width=1,rot=0){
 g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);g.lineWidth=width;g.strokeStyle=col;g.stroke()
}
function world(g,x,y,r,id,t,panic,side,quiet){
 g.save();g.translate(x,y)
 const a=(id+1)*2.4+t*(.31+panic*.358),turn=cos(a),angle=sin(a)
 const tilt=.128*side
 const red=panic>.39
 const cold=red?'#ff7864':side<0?'#78dcff':'#bba2ff'
 wash(g,0,0,r*1.43,[[0,'#151421'],[.63,red?'#ff512448':side<0?'#4385ff64':'#7545ff59'],[1,'#00000000']])
 g.setLineDash([1,5]);ellipse(g,0,0,r*1.127,r*1.127,'#ffd38590',1.7);g.setLineDash([])
 ellipse(g,0,0,r*1.05,r*1.05,'#f2a34566',1)
 for(let i=0;i<4;i++){
   g.beginPath();g.arc(0,0,r*1.169,i*tau/4-.104,i*tau/4+.104)
   g.strokeStyle=gold;g.lineWidth=max(1,r*.015);g.stroke()
 }
 g.save()
 g.beginPath();g.arc(0,0,r,0,tau);g.clip()
 g.fillStyle='#030812';g.fillRect(-r,-r,2*r,2*r)
 wash(g,0,0,r,[[0,red?'#270709':'#0b142b'],[.7,red?'#56131b':side<0?'#102d50':'#211e55'],[.968,red?'#ad3629':'#244a8e'],[1,red?'#ff8449':'#69beff']])
 g.rotate(.184*side)
 // Tilt, spin, then cull samples on the far hemisphere.
 const palette=red?['#ff673985','#ff984766','#ffc080']:side<0?['#3fc4fc88','#9adaff4d','#8ae8ff']:['#a28aff91','#9fb6ff61','#d6bbff']
 for(const [u,h,v,k] of continents(id)){
   const z=v*turn-u*angle
   if(z*cos(tilt)+h*sin(tilt)<=.007)continue
   const X=(u*turn+v*angle)*r,Y=(z*sin(tilt)-h*cos(tilt))*r
   const s=max(1.15,r*(k===2?.022:.014))
   g.fillStyle=palette[k];g.fillRect(X-s*.5,Y-s*.5,s,s)
 }
 g.beginPath()
 for(let i=-6;i<12;i++){
   let move=true
   for(let j=0;j<=72;j++){
     const lat=i<1?(i+3)*.395:(j-36)*Math.PI/72,lon=i<1?j*tau/72:i*tau/11+a
     const u=sin(lon)*cos(lat),v=cos(lon)*cos(lat),h=sin(lat)
     if(v*cos(tilt)+h*sin(tilt)<0){move=true;continue}
     const X=u*r,Y=(v*sin(tilt)-h*cos(tilt))*r
     if(move)g.moveTo(X,Y);else g.lineTo(X,Y)
     move=false
   }
 }
 g.strokeStyle=red?'#ffaf796d':'#81ceff63';g.lineWidth=.87;g.stroke()
 g.restore()
 g.shadowColor=cold;g.shadowBlur=quiet?0:11
 ellipse(g,0,0,r,r,cold,2.4)
 ellipse(g,0,0,r*.978,r*.978,cold+'aa',1.1)
 g.shadowBlur=0
 // An orbital trace passes in front of the globe.
 g.rotate(-.21*side)
 g.beginPath();g.ellipse(0,0,r*1.274,r*.346,0,-.235,Math.PI+.235)
 g.strokeStyle=cold+'bd';g.lineWidth=1.2;g.stroke()
 const u=t*1.06+id
 if(sin(u)>-.13){
   const X=r*1.275*cos(u),Y=r*.346*sin(u)
   wash(g,X,Y,13,[[0,ice],[1,'#00bbff00']])
   g.fillStyle='#fffcdf';g.fillRect(X-2,Y-2,4,4)
 }
 g.restore()
}
function currents(g,cx,y,R,dx,t,f){
 g.save()
 g.globalCompositeOperation='lighter'
 for(let k=-1;k<=1;k+=2){
   for(let j=0;j<4;j++){
     const h=k*R*(.49+.19*j+.132*cos(t*4+j))
     g.beginPath()
     g.moveTo(cx-dx,y)
     g.bezierCurveTo(cx-dx*.68,y+h*1.53,cx+dx*.41,y+h*1.5,cx+dx,y)
     g.strokeStyle=j%2?'#ff3a6b6b':'#ff362852';g.lineWidth=1+.962*f;g.stroke()
   }
   for(let j=0;j<20;j++){
     const u=(.526*t+j/20)%1,v=sin(Math.PI*u),x=cx+(2*u-1)*dx
     const h=y+k*(.17+.17*sin(j*25.37+t*3.7))*R*v
     const size=1.1+1.91*v*(.61+.39*cos(j*2.13+t*5))
     g.fillStyle=ice;g.fillRect(x-size,h-size,2*size,2*size)
     if(v>.37)wash(g,x,h,12,[[0,'#19ecffb5'],[1,'#20aaff00']])
   }
 }
 g.restore()
}
function fracture(g,x,y,length,t,progress,quiet){
 if(progress<=0)return
 g.save()
 g.globalAlpha=progress
 const u=quiet?0:Math.floor(t*11)
 function crack(x,y,angle,n,d,seed,depth){
   let a=angle
   const p=new Path2D()
   p.moveTo(x,y)
   for(let j=0;j<n;j++){
     a=angle+.6*sin(17.55*seed+u*.36+4.3*j)+.26*cos(5.721*j+seed*3)
     x+=cos(a)*d;y+=sin(a)*d
     p.lineTo(x,y)
     if(depth&&j%5===2)crack(x,y,a+(j%2?.822:-.86),9,d*.73,seed+j,0)
   }
   for(const [w,c] of [[10,'#ff42151e'],[5,'#ff2b6059'],[depth?1.83:.75,'#ffe5cf']]){
     g.strokeStyle=c;g.lineWidth=w;g.stroke(p)
   }
 }
 for(let i=0;i<13;i++)crack(x,y,i*2.39996,22,length*progress*(.033+.014*sin(i*12.24)),i,1)
 wash(g,x,y,length*.41,[[0,'#fffdde'],[.092,'#ff987bb5'],[.48,'#ff443244'],[1,'#ff333300']])
 g.restore()
}

// Draw in CSS pixels and cap the offscreen work on very large displays.
export const duration=5.36
export function scope(canvas){
 const g=canvas.getContext('2d',{alpha:false})
 const grain=document.createElement('canvas')
 grain.width=193;grain.height=137
 const noise=grain.getContext('2d'),pic=noise.createImageData(193,137)
 for(let j=0;j<pic.data.length;j+=4){
   const q=Math.random()*255
   pic.data.set([q,.913*q,.789*q,255],j)
 }
 noise.putImageData(pic,0,0)
 const film=g.createPattern(grain,'repeat')
 function write(s,x,y,px,color,align='center',style='mono',spacing=0,limit=innerWidth){
   g.save()
   g.textBaseline='middle';g.textAlign=align;g.fillStyle=color
   g.font=(style==='mono'?'bold '+px+'px Consolas, "Courier New", monospace':'900 '+px+'px "Arial Black", "Segoe UI", Arial, sans-serif')
   g.letterSpacing=spacing+'px'
   g.shadowBlur=px*.35;g.shadowColor=color+'65'
   g.fillText(s,x,y,limit)
   g.restore()
 }
 function round(x,y,w,h,r,color,l=1,fill=false){
   g.beginPath();g.roundRect(x,y,w,h,r);g.lineWidth=l
   if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.stroke()}
 }
 return function draw(pair,day,time,quiet,waiting=false,bulletin){
   const w=innerWidth,h=innerHeight,pixel=min(2,devicePixelRatio||1,1900/w,1400/h)
   const W=Math.round(w*pixel),H=Math.round(h*pixel)
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   g.setTransform(pixel,0,0,pixel,0,0)
   const compact=w/h<=1,short=h<490,tall=w/h<.727,cx=w/2
   const inset=min(w*.037,h*.048),left=inset+max(11,inset*.68),right=w-left
   const R=min(w*.155,h*(short?.17:.18)),y=h*(tall?.464:.479)
   const fs=max(10,min(h*.023,w*.029)),title=min(h*.069,w*(tall?.114:.067))
   const phase=waiting?0:time
   const overlap=waiting?0:ramp(phase,.56,4.51),f=waiting?0:ramp(phase,3.27,4.815)
   const dx=quiet?min(w*.232,R*1.62):mix(min(w*.241,R*1.84),R*.961,overlap)
   const t=quiet?1.1:time
   const fault=f>.14
   const tint=fault?hot:gold
   const grainX=quiet?0:Math.floor(631*t)%193
   g.fillStyle='#080605';g.fillRect(0,0,w,h)
   // Warm phosphor around the perimeter and black monitor glass.
   g.save()
   g.shadowColor='#ff832b';g.shadowBlur=16
   round(inset,inset,w-2*inset,h-2*inset,inset*.73,'#e29242',1.57)
   g.restore()
   round(inset-5,inset-5,w-2*inset+10,h-2*inset+10,inset*.91,'#e37d293c')
   round(inset+4,inset+4,w-2*inset-8,h-2*inset-8,inset*.69,'#c778383d')
   g.save()
   g.beginPath();g.roundRect(inset+3,inset+3,w-2*inset-6,h-2*inset-6,inset*.72);g.clip()
   wash(g,cx,y,max(w*.81,h*.687),[[0,fault?'#2d080f':'#02050a'],[.37,'#110c0b'],[1,'#522000']])
   const grid=max(20,min(w/18,h/10.8)),header=inset+max(28,min(h*.061,54)),bottom=h-(short?44:63)-inset
   for(let j=-24;j<=24;j++){
     const X=cx+grid*j
     g.beginPath();g.moveTo(X,header)
     g.quadraticCurveTo(X+j*grid*.073,y,X,bottom)
     g.strokeStyle='#f7983515';g.lineWidth=1;g.stroke()
   }
   for(let j=-12;j<=12;j++){
     const Y=y+grid*j
     if(Y>=header&&Y<bottom)line(g,inset,Y,w-inset,Y,'#f9a05214')
   }
   g.fillStyle='#ff8c1712';g.fillRect(inset,inset,w-2*inset,header-inset)
   for(let Y of [header,bottom])line(g,left-5,Y,right+5,Y,'#ffae50ae',1.17)
   const labelY=(header+inset)*.5
   for(let k=-1;k<=1;k++)ellipse(g,left+fs,labelY,fs*.98,fs*.35,gold,1.2,k*1.04)
   write(compact?'CROSSROADS':'CROSSROADS  /  ORBITAL WATCH',left+fs*2.73,labelY,fs,gold,'left','mono',1.3,w*.52)
   write(day.toUpperCase()+'   /   '+(waiting?'TEST':'CH. 07'),right,labelY,fs,gold,'right','mono',1,w*.37)
   for(let j=-42;j<=42;j++){
     const X=mix(left,right,(42+j)/84)
     line(g,X,header+2,X,header+(j%7?5:9),'#ffbb6555')
   }
   // Range rings, closing trajectories and two independent rotating projections.
   for(let j=0;j<3;j++){
     g.setLineDash([6-j,6+j*2])
     ellipse(g,cx,y,dx+R*(.65+j*.48),R*(.74+j*.37),'#f29b454f',1,(j-1)*.214)
   }
   g.setLineDash([])
   line(g,left,y,right,y,'#ffbb6355')
   for(let side of [-1,1]){
     const edge=side<0?left:right
     for(let k=-9;k<=9;k++)line(g,edge,y+k*R/9,edge+side*(k%3?4:9),y+k*R/9,'#ffb23da9')
     if(!compact)for(let j=0;j<3;j++){
       const x=cx+side*(dx+R*(1.32+.143*j))
       const color=j===Math.floor(t*4)%3?tint:'#c87f43'
       line(g,x,y,x+side*R*.07,y-R*.087,color,2);line(g,x,y,x+side*R*.07,y+R*.087,color,2)
     }
   }
   currents(g,cx,y,R,dx,t,f)
   const labelTop=y+R*1.29
   const font=min(w*.037,h*.032)
   for(let j=0;j<2;j++){
     const side=j?1:-1,planet=pair[j],X=cx+side*dx
     world(g,X,y,R,planet.id,t,f,side,quiet)
     const tagX=cx+side*min(w*.228,R*1.62),tagW=min(w*.38,max(R*1.432,(planet.name.length+1)*font*.64))
     line(g,X,y+R*1.113,tagX,labelTop,'#d1873f',1)
     const tagH=font*1.46
     round(tagX-tagW/2,labelTop,tagW,tagH,2,planet.saved?'#80eada':gold,1,true)
     write(planet.name.toUpperCase(),tagX,labelTop+tagH*.52,font,'#251305','center','mono',.64,tagW-7)
     if(!short)write(planet.saved?'STABILIZED':fault?'LOSING SIGNAL':'AT RISK',tagX,labelTop+tagH+fs*.92,fs*.877,planet.saved?'#89fce7':tint,'center','mono',1.58,w*.34)
   }
   fracture(g,cx,y,min(w*.59,h*.836),t,quiet?0:f,quiet)
   // A locked reticle survives the initial interference.
   const topY=header+(y-R*1.19-header)*(tall?.531:.433)
   const headline=fault?'#ff9975':'#ffcf81'
   if(tall)write('INCURSION',cx,topY-title*1.048,title,headline,'center','heavy',title*.071,w*.867)
   write(tall?'WARNING':'INCURSION WARNING',cx,topY,title,headline,'center','heavy',title*(tall?.084:.047),w*.836)
   if(!short){
     const info=waiting?'EMERGENCY BROADCAST  /  SIMULATION':'IMPACT  T−'+(duration+approach-phase).toFixed(1).padStart(4,'0')+' S'
     write(info,cx,topY+title*(tall?1.073:.85),fs*(tall?1.258:1.072),tint,'center','mono',1.782,w*.81)
   }
   const caption=waiting?'SIGNAL ACQUIRED':fault?'CONTAINMENT FAILED':phase>1.72?(bulletin||'TWO REALITIES ARE MERGING'):'COLLISION COURSE DETECTED'
   const statusY=tall?bottom-min(h*.106,w*.239):(labelTop+font*1.46+(short?0:fs*1.41)+bottom)/2
   if(tall){
     const center=(labelTop+font*1.46+fs*1.6+statusY-w*.05)*.5
     for(let j=-37;j<=37;j++){
       const X=cx+j*(right-left)/74
       const pulse=.26+.75*Math.pow(.5+.5*cos(j*.19+t*4),2)
       const v=min(h*.045,w*.086)*pulse*(.24+.73*Math.abs(sin(.794*j+t*6)+.23*sin(1.462*j+t*8)))
       line(g,X,center-v,X,center+v,Math.abs(j)%3===0?tint:tint+'86',2)
     }
     write('RF   /   ORBITAL WATCH',cx,(statusY+bottom)*.5+fs*.465,fs,tint,'center','mono',1.12)
   }
   const statusH=min(h*.05,w*.096),width=(!fault&&phase>1.72&&bulletin&&!waiting)?min(w*.79,h*1.4):min(w*.81,h*.751)
   round(cx-width*.5,statusY-statusH/2,width,statusH,2,fault?'#b72216':'#39210e',1,true)
   round(cx-width*.5,statusY-statusH/2,width,statusH,2,tint)
   write(caption,cx,statusY,min(w*.038,h*.03),fault?'#fff3dc':'#ffc061','center','mono',1.25,width*.922)
   for(let s of [-1,1])for(let j=0;j<6;j++){
     const x=cx+s*(width*.5+fs*(.72+.56*j))
     if(x<left||x>right)continue
     line(g,x-3,statusY+statusH*.38,x+3,statusY-statusH*.38,tint,fs*.284)
   }
   const bY=(h-inset+bottom)*.5
   if(!compact){
     write('RF',left,bY,fs,gold,'left')
     for(let k=0;k<39;k++){
       const x=left+fs*(2.5+k*.347),v=(.21+Math.abs(sin(k*22+t*7)*sin(k*4.83+t*4)))*fs
       line(g,x,bY-v,x,bY+v,k>34?tint:'#e8a04b',2)
     }
   }
   g.save()
   g.globalAlpha=quiet?.033:.057+.037*f
   g.translate(-grainX,-grainX*.28);g.fillStyle=film;g.fillRect(0,0,w+200,h+150);g.restore()
   if(!quiet){
     const Y=(t*.46%1)*h
     const band=g.createLinearGradient(0,Y-50,0,Y+22)
     band.addColorStop(0,'#fff3bd00');band.addColorStop(.84,'#f9cb8816');band.addColorStop(1,'#fffde900')
     g.fillStyle=band;g.fillRect(0,Y-50,w,72)
     if(!waiting&&(time<.101||Math.abs(time-1.68)<.052||Math.abs(time-3.343)<.073||time>4.776)){
       for(let j=0;j<6;j++){
         const Y=(.5+.47*sin(j*7.63+Math.floor(time*28)))*h,H=h*(.007+.027*(j%3))
         const shift=(j%2?-1:1)*(4+18*f)
         g.drawImage(canvas,0,Y*pixel,W,H*pixel,shift,Y,w,H)
       }
     }
   }
   g.fillStyle='#00000028'
   for(let j=0;j<h;j+=3)g.fillRect(0,j,w,1)
   g.restore()
   if(!waiting&&phase>5.01){
     const k=ramp(phase,5.01,duration)
     g.fillStyle=quiet?'rgba(4,2,1,'+k+')':'#040201'
     const d=quiet?h/2:h*.5*k
     g.fillRect(0,0,w,d);g.fillRect(0,h-d,w,d)
     if(k>.963&&!quiet)line(g,w*.19,h*.5,w*.81,h*.5,'#ffe684',1.55)
   }
 }
}
