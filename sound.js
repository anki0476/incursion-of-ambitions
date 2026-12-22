// A short impact transient followed by a low, falling pressure wave.
export function playImpact(audio){
  if(!audio)return
  const now=audio.currentTime
  const boom=audio.createOscillator(),env=audio.createGain()
  boom.frequency.setValueAtTime(147,now)
  boom.frequency.exponentialRampToValueAtTime(46,now+.24)
  boom.frequency.exponentialRampToValueAtTime(27,now+1.56)
  env.gain.setValueAtTime(0,now)
  env.gain.linearRampToValueAtTime(.26,now+.018)
  env.gain.exponentialRampToValueAtTime(.00001,now+2.2)
  boom.connect(env).connect(audio.destination)
  boom.start(now);boom.stop(now+2.2)
  const buffer=audio.createBuffer(1,Math.round(2.6*audio.sampleRate),audio.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),tail=audio.createGain()
  noise.buffer=buffer
  filter.type='lowpass'
  filter.frequency.setValueAtTime(3600,now)
  filter.frequency.exponentialRampToValueAtTime(175,now+.65)
  tail.gain.setValueAtTime(0,now)
  tail.gain.linearRampToValueAtTime(.17,now+.01)
  tail.gain.exponentialRampToValueAtTime(.012,now+.17)
  tail.gain.linearRampToValueAtTime(.31,now+.32)
  tail.gain.exponentialRampToValueAtTime(.0001,now+2.6)
  noise.connect(filter).connect(tail).connect(audio.destination)
  noise.start(now)
  // Short secondary failures move across the stereo image as the crust separates.
  for(let j=0;j<15;j++){
    const at=now+.28+j*.129+.048*Math.sin(j*5.4)
    const chip=audio.createBufferSource(),band=audio.createBiquadFilter()
    const impulse=audio.createGain(),pan=audio.createStereoPanner()
    chip.buffer=buffer
    band.type='bandpass'
    const base=160+1500*((j*7)%15)/15
    band.frequency.setValueAtTime(base,at)
    band.frequency.exponentialRampToValueAtTime(base*.31,at+.225)
    band.Q.value=2.2
    pan.pan.value=Math.sin(j*2.91)*.71
    impulse.gain.setValueAtTime(.0001,at)
    impulse.gain.exponentialRampToValueAtTime(.109-j*.004,at+.007)
    impulse.gain.exponentialRampToValueAtTime(.0001,at+.297)
    chip.connect(band).connect(impulse).connect(pan).connect(audio.destination)
    chip.start(at,j*.08,.31)
  }
  const quake=audio.createOscillator(),rumble=audio.createGain()
  quake.frequency.setValueAtTime(68,now+1.29)
  quake.frequency.exponentialRampToValueAtTime(28,now+3.46)
  rumble.gain.setValueAtTime(.0001,now+1.29)
  rumble.gain.exponentialRampToValueAtTime(.143,now+1.55)
  rumble.gain.exponentialRampToValueAtTime(.0001,now+3.56)
  quake.connect(rumble).connect(audio.destination)
  quake.start(now+1.29);quake.stop(now+3.56)
}
