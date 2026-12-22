import {oval,box,line,glow} from './core.js'
// Coordinates are relative to the character's feet.
export function actor(c,x,y,t,scale=1,walk=false,color='#fc5956',ghost=false,face=0){
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.scale(scale,scale)
  if(ghost){glow(c,0,-10,24,color+'99');c.globalAlpha=.66}
  oval(c,0,0,7,2,'#14102b80')
  const step=walk?Math.round(Math.sin(t*17)*2):0
  box(c,-4,-5,3,6-Math.max(0,step*2),'#151932')
  box(c,1,-5,3,6+Math.min(0,step*2),'#151932')
  c.translate(0,walk?-Math.abs(step):Math.round(Math.sin(t*3)*.6))
  if(face<0)c.scale(-1,1)
  for(let j=0;j<9;j++){
    const w=Math.round(3+j*.34)
    box(c,-w,-12+j,w*2+1,1,'#182143')
    box(c,-w+1,-12+j,w,1,'#365485')
    box(c,-w,-12+j,1,1,'#78a1c5')
  }
  box(c,-4,-6,9,1,'#6688ac')
  for(let i=0;i<19;i++){
    const y=-13+Math.sin(t*6+i*.4)*1.3+i*.13
    box(c,-i,y,1,i>15?2:3,'#933049')
    box(c,-i,y,1,i>15?1:2,color)
  }
  box(c,-5,-13,11,3,color)
  box(c,-4,-11,7,1,'#ffd0a1')
  const rows=['    w  w    ','  wwwwtw ww ',' wwwwwwwww  ',' wwwwwwwwww ','wtwwwwwwwwwt','wtwwwwwwwwtt',' tttwwtwwtt ',' ssttttttst ','  ssssssss  ','   s ss s   ']
  for(let i=0;i<rows.length;i++)for(let j=0;j<12;j++){
    const col=({w:'#fff5d9',t:'#dfdbf2',s:'#a99ccf'})[rows[i][j]]
    if(col)box(c,j-6,i-22,1,1,col)
  }
  if(face){
    box(c,0,-17,6,4,'#242043')
    box(c,1,-16,1,2,'#fdfaba');box(c,5,-16,1,2,'#fdfaba')
  }
  c.restore()
}
