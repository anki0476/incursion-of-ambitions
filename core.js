export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const mix=(a,b,t)=>a+(b-a)*t
export function box(c,x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
export function line(c,x,y,X,Y,col,size=1){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
  for(let i=0;i<=n;i++)box(c,mix(x,X,i/n),mix(y,Y,i/n),size,size,col)
}
export function oval(c,x,y,w,h,col){
  h=Math.round(h)
  for(let i=-h;i<=h;i++){
    const r=Math.round(w*Math.sqrt(1-(i/(h+.3))**2))
    box(c,x-r,y+i,2*r+1,1,col)
  }
}
export function poly(c,points,col){
  c.fillStyle=col;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
}
export function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
