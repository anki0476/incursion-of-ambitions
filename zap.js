// Short, synthesized electrical attacks. No samples or separate audio context.
export function zap(ctx,event){
  if(!ctx||ctx.state==='closed')return
  const now=ctx.currentTime,charge=event==='charge',landing=event==='in'
  const duration=charge?.36:.49
  const buffer=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate)
  const a=buffer.getChannelData(0)
  for(let i=0;i<a.length;i++){
    const u=i/a.length
    const s=charge?u*u*.58:Math.exp(-u*7)
    const crackle=Math.sin(i*.0043+Math.sin(i*.00153)*4.8)
    a[i]=(Math.random()*2-1)*(.38+Math.max(0,crackle))*s
  }
  const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  noise.buffer=buffer;filter.type=charge?'bandpass':'lowpass'
  filter.frequency.setValueAtTime(charge?390:6200,now)
  filter.frequency.exponentialRampToValueAtTime(charge?4500:490,now+duration*.83)
  gain.gain.value=charge?.14:.235
  noise.connect(filter).connect(gain).connect(ctx.destination)
  noise.start(now)
  const osc=ctx.createOscillator(),env=ctx.createGain()
  osc.type=charge?'triangle':'sine'
  osc.frequency.setValueAtTime(charge?128:landing?257:195,now)
  osc.frequency.exponentialRampToValueAtTime(charge?952:landing?88:44,now+duration*.65)
  env.gain.setValueAtTime(.00001,now)
  env.gain.exponentialRampToValueAtTime(charge?.045:.13,now+(charge?.278:.012))
  env.gain.exponentialRampToValueAtTime(.00001,now+duration)
  osc.connect(env).connect(ctx.destination);osc.start(now);osc.stop(now+duration)
}
