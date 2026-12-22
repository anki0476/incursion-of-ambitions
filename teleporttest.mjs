import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {createRequire} from 'node:module'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('.',import.meta.url))
const runtime=join(homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node')
const local=createRequire(import.meta.url)
const bundled=createRequire(join(runtime,'package.json'))
let chromium
for(const req of [local,bundled]){
  try{chromium=req('playwright-core').chromium;break}catch{}
}
if(!chromium)throw Error('For review only, install playwright-core in the copied project or use an available local browser preview.')
let browser,reason
for(const channel of process.env.BROWSER_CHANNEL?[process.env.BROWSER_CHANNEL]:['chrome','msedge',undefined]){
  try{browser=await chromium.launch({headless:true,channel,args:['--enable-unsafe-swiftshader']});break}
  catch(e){reason=e}
}
if(!browser)throw reason
const limit=s=>String(s).replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g,'module').slice(0,900)
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(limit(e.stack||e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(limit(m.text()))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+limit(r.url()))})
  const out=join(root,'renders')
  mkdirSync(out,{recursive:true})
  const snap=name=>page.screenshot({path:join(out,name+'.png')})
  // Feed deterministic frame times to the game's animation loop only.
  await page.addInitScript(()=>{
    const frame=requestAnimationFrame.bind(window)
    let pending,now=1000,age=0
    window.requestAnimationFrame=cb=>{
      if(cb.name!=='loop')return frame(cb)
      pending=cb
      return 1
    }
    window.advance=ms=>{
      if(!pending)throw Error('Missing game loop')
      while(age<ms){
        const delta=Math.min(ms-age,55)
        age+=delta;now+=delta
        pending(now)
      }
    }
  })
  const step=t=>page.evaluate(t=>window.advance(t),t)
  const load=async options=>{
    await page.goto(pathToFileURL(join(root,'play.html')).href+'?teleport'+options)
    await page.waitForSelector('body[data-ready=yes]')
    await step(40)
  }
  const pick=n=>page.click('[data-planet="'+n+'"]')
  const active=()=>page.isVisible('#transit')
  const title=()=>page.textContent('h1')
  await load('')
  assert.equal(await title(),'Dorm Planet')
  const record=process.argv.includes('--film')
  const frames=record?mkdtempSync(join(tmpdir(),'lightning-')):''
  let index=0
  const capture=async()=>{
    const path=join(frames,String(index++).padStart(3,'0')+'.jpg')
    await page.screenshot({path,quality:96})
  }
  await page.keyboard.press('Escape')
  if(record)for(let j=0;j<12;j++){await step(40+j*1000/30);await capture()}
  await page.keyboard.press('t')
  await pick(4)
  assert(await active())
  const start=record?40+11000/30:40
  if(record){
    for(let j=1;j<=65;j++){
      await step(start+j*1000/30)
      await capture()
      if(j===13)await snap('lightning')
      if(j===32)await snap('touchdown')
    }
    const samples=await page.evaluate(async()=>{
      const {zap}=await import('zap')
      const mix=new Float32Array(48000*3)
      for(const [event,when] of [['charge',.4],['out',.75],['in',1.31]]){
        const audio=new OfflineAudioContext(1,24000,48000)
        zap(audio,event)
        const channel=(await audio.startRendering()).getChannelData(0)
        for(let k=0;k<channel.length;k++)mix[k+Math.round(when*48000)]+=channel[k]
      }
      return Array.from(mix)
    })
    assert(samples.some(x=>Math.abs(x)>.1))
    assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
    const wav=join(frames,'electric.f32')
    writeFileSync(wav,Buffer.from(Float32Array.from(samples).buffer))
    execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',join(frames,'%03d.jpg'),
      '-f','f32le','-ar','48000','-ac','1','-i',wav,'-c:v','libx264','-crf','16',
      '-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',join(out,'lightning.mp4')])
    console.log('Recorded '+index+' frames, synchronized electrical audio')
  }else{
    await step(start+427);await snap('lightning')
    await step(start+1063);await snap('touchdown')
    await step(start+1600)
  }
  assert(!await active())
  assert.equal(await title(),'Studio Planet')
  assert(await page.isVisible('#warp'))
  await page.setViewportSize({width:390,height:844})
  await load('&overview')
  await pick(1)
  await step(485)
  assert.equal(await title(),'Dorm Planet');await snap('lightning-mobile')
  await step(1130);await snap('touchdown-mobile')
  await step(1640)
  assert(!await active())
  assert.equal(await title(),'Labs Planet')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.keyboard.press('t');await pick(0)
  await step(1660)
  assert(!await active())
  assert.equal(await title(),'Library Planet')
  await page.keyboard.press('t');await pick(0)
  assert(!await active())
  assert.deepEqual(errors,[])
  console.log('Planet jumps, overview, phone, same world and reduced motion passed')
}finally{await browser.close()}
