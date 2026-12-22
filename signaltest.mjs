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
  const tap=id=>page.locator('[data-station="'+id+'"]').click()
  const title=name=>page.waitForSelector('h1:has-text("'+name+'")')
  const air=()=>page.waitForSelector('#transit',{state:'hidden'})
  const click=key=>page.keyboard.press(key)

  const timed=process.argv.includes('--timed')
  const url=pathToFileURL(join(root,'play.html')).href
  const wait=ms=>page.waitForTimeout(ms)
  const ready=()=>page.waitForSelector('body[data-ready=yes]')
  await page.goto(url+(timed?'?library':'?warning'))
  await ready()
  const rules=await page.evaluate(async()=>{
    const {warningFor}=await import('signal')
    const cue=(phase,timer,reserve=0)=>warningFor({phase,timer,reserve})?.cue||'-'
    return [cue('explore',0),cue('work',10.1),cue('work',10),cue('second',6,1),cue('second',2,1),cue('warp',4,2),cue('warp',5),cue('report',0)]
  })
  assert.deepEqual(rules,['-','-','final','-','final','closing','-','-'])
  const alert='#broadcast:not([hidden])'
  const see=async s=>page.waitForSelector(s,{state:'visible'})
  const monitor=()=>see(alert)
  const labels=async names=>{
    await see('.in-orbit .planetTag')
    assert.deepEqual((await page.locator('.planetTag').allTextContents()).sort(),names.sort())
    const tags=await page.locator('.planetTag').evaluateAll(els=>els.map(el=>{
      const {top,bottom,left,right}=el.getBoundingClientRect()
      if(top<0||bottom>innerHeight||left<0||right>innerWidth)throw Error(el.textContent+' off screen')
      return {top,bottom,left,right}
    }))
    const [a,b]=tags
    assert(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)
  }
  if(timed){
    await tap(0);await title('Reading Room');await air()
    await tap(0);await see('#answer')
    await page.waitForSelector('#count.rxUrgent',{timeout:120000})
    console.log('Live warning in an active task',await page.innerText('#count'))
    await snap('live-task')
    await click('Escape');await see('#hudTime.urgent')
    await snap('live-counter')
    await click('Escape');await see('#popup h2:has-text("Paused")')
    const clock=await page.innerText('#hudTime')
    await wait(300);assert.equal(await page.innerText('#hudTime'),clock)
    await click('Escape');await monitor()
    await snap('deadline-alert')
    await see('#instruction:has-text("Missed deadline")')
    await labels(['Library','Labs'])
    await see('#popup h2:has-text("Incursion")')
    const report=await page.innerText('#popup')
    assert.match(report,/Library\s+Missed ◆◇/i)
    assert.match(report,/Labs\s+Missed ◆◇/i)
    await page.click('#popup .primary')
    await see('#eyebrow:has-text("Tuesday")')
    console.log('Deadline, pause, transmission, 3D impact and stability loss passed')
  }else{
    await monitor();await snap('warning-standby')
    await page.click('.rx-go');await page.mouse.move(14,26);await wait(940)
    await snap('incursion-warning')
    await page.waitForSelector('.rx-speech:has-text("Containment")',{state:'attached'})
    await wait(681);await snap('incursion-breach')
    await see('#instruction:has-text("Simulation")')
    await page.waitForSelector('#broadcast',{state:'hidden'})
    await labels(['Studio','Sports Arena'])
    await snap('game-approach')
    await see('#titlePlate');await title('Dorm Planet')
    assert(!await page.isVisible('.planetTag'))
    await click('t');await see('[data-planet="4"]')
    for(const n of [4,6])assert.match(await page.innerText('[data-planet="'+n+'"]'),/◆◆/)
    await click('Escape')
    await page.setViewportSize({width:390,height:844})
    await page.click('#pause');await page.getByText('Preview incursion').click()
    await monitor();await wait(974);await snap('warning-phone')
    await page.click('.rx-audio');assert.equal(await page.textContent('.rx-audio'),'Sound off')
    await page.setViewportSize({width:812,height:375});await wait(372);await snap('warning-small')
    await click('Space');await see('#instruction:has-text("Simulation")')
    await labels(['Studio','Sports Arena']);await snap('game-landscape')
    await page.setViewportSize({width:390,height:844})
    await wait(260);await labels(['Studio','Sports Arena']);await snap('game-phone')
    await click('Escape');await see('#titlePlate')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width:1280,height:720})
    await page.click('#endDay');await page.locator('#popup .choices button').last().click()
    await monitor();await click('Escape');await see('#popup h2:has-text("Incursion")')
    assert.match(await page.innerText('#popup'),/Studio\s+Missed ◆◇/i)
    console.log('Warning playback, mobile, sound, rehearsal, skip, reduced motion and manual loss passed')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
