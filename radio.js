import samples from 'dispatch'

// A narrow-band campus radio with an independent, disposable signal path.
// Muting or resolving a threat cancels scheduled pulses as well as current sound.
export function receiver(sound){
 const memory=new Map()
 let stop=()=>{}
 function transmit(cue){
   stop()
   const ctx=sound.receiver
   if(!ctx||!cue)return
   const start=ctx.currentTime+.018
   const mix=ctx.createGain(),bus=ctx.createDynamicsCompressor()
   bus.threshold.value=-13;bus.ratio.value=5;mix.gain.value=.75
   mix.connect(bus);bus.connect(ctx.destination)
   const players=[]
   stop=()=>{
     for(const node of players)node.stop()
     mix.disconnect();bus.disconnect();stop=()=>{}
   }
   function sweep(freq,end,at,life,vol,type='sine'){
     const node=ctx.createOscillator(),env=ctx.createGain()
     const t=start+at
     node.type=type
     node.frequency.setValueAtTime(freq,t)
     node.frequency.exponentialRampToValueAtTime(end,t+life)
     env.gain.setValueAtTime(0,t)
     env.gain.linearRampToValueAtTime(vol,t+Math.min(.036,life*.14))
     env.gain.exponentialRampToValueAtTime(.0001,t+life)
     node.connect(env).connect(mix);node.start(t);node.stop(t+life)
     players.push(node)
   }
   function noise(at,life,volume,cut=1490){
     const n=ctx.createBufferSource(),env=ctx.createGain(),filter=ctx.createBiquadFilter()
     const t=start+at
     n.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*life),ctx.sampleRate)
     const data=n.buffer.getChannelData(0)
     for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
     filter.type='bandpass';filter.frequency.value=cut;filter.Q.value=.59
     env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+.012)
     env.gain.setValueAtTime(volume*.74,t+life*.74);env.gain.linearRampToValueAtTime(0,t+life)
     n.connect(filter).connect(env).connect(mix);n.start(t);players.push(n)
   }
   function speak(key,at,volume=1,from=0,rate=.947){
     if(!memory.has(key)){
       const pcm=atob(samples[key]),buffer=ctx.createBuffer(1,pcm.length/2,16000)
       const data=buffer.getChannelData(0)
       let high=.16
       for(let i=0;i<data.length;i++){
         const raw=pcm.charCodeAt(i*2)+256*pcm.charCodeAt(i*2+1)
         data[i]=(raw>32767?raw-65536:raw)/32768
         high=Math.max(high,Math.abs(data[i]))
       }
       for(let i=0;i<data.length;i++)data[i]=Math.tanh(2.6*data[i]/high)*.52
       memory.set(key,buffer)
     }
     const voice=ctx.createBufferSource(),hi=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter(),amp=ctx.createGain()
     voice.buffer=memory.get(key);voice.playbackRate.value=rate
     hi.type='highpass';hi.frequency.value=285;lo.type='lowpass';lo.frequency.value=3630
     amp.gain.value=volume
     voice.connect(hi).connect(lo).connect(amp).connect(mix)
     voice.start(start+at,from)
     players.push(voice)
   }
   function chirp(t){
     sweep(777,770,t,.151,.118,'triangle')
     sweep(1166,1150,t+.082,.157,.09,'triangle')
   }
   if(cue==='tick'){sweep(480,249,0,.14,.09);return}
   if(cue==='final'||cue==='closing'){
     noise(0,.139,.074);chirp(.028);speak(cue,.19,.91)
     return
   }
   noise(0,.244,.168)
   noise(.21,4.88,.009)
   chirp(.082);chirp(.258)
   speak('alert',.455);speak('orbit',1.837)
   sweep(98,41,.061,4.9,.23)
   sweep(53,111,.826,3.86,.161,'triangle')
   for(const t of [1.637,2.216,2.736,3.172,3.487,3.762,4.012,4.24,4.45,4.621])sweep(939,916,t,.084,.068)
   noise(1.59,.137,.099);noise(3.313,.212,.126)
   speak('failure',3.503,1,.012,.923)
   speak('failure',4.643,.429,.686,.87)
   speak('failure',4.83,.234,.686,.777)
   sweep(89,26,4.386,.879,.219,'sawtooth')
   noise(4.965,.187,.187,2670);noise(5.093,.088,.141,647)
 }
 return {transmit,cut:()=>stop()}
}
