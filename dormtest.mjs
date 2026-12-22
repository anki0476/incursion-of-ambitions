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

  await page.goto(pathToFileURL(join(root,'play.html')).href+'?play')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Dorm Planet')
  await snap('dorm-play')
  const bad=await page.evaluate(async()=>{
    const {walkable,route,locationY}=await import('walk')
    const {dormSites,dormSpawn}=await import('dorm'),{suiteSites}=await import('bedroom')
    const {center,crossing,span}=await import('moonwater')
    const failures=[]
    for(const [map,start,stops,blocked] of [
      ['dormitory',dormSpawn,dormSites,[[.425,.428],[-3.511,-15.284],[4.333,15.18],[5.789,-10.365],[-11.745,5.013],[center,crossing+1],[center,crossing-1],[12.755,-4.187]]],
      ['bedroom',[0,3.49],suiteSites,[[-3.473,-1.809],[3.5,-3.662],[-4.682,3.271],[6.78,1.32]]]
    ]){
      for(const b of blocked)if(walkable(map,...b)||route(map,start,b))failures.push({blocked:b,map})
      const all=[start,...stops.map(t=>[t.x,t.z])]
      if(map==='dormitory'){
        const across=[[center-span-.44,crossing],[center+span+.44,crossing]]
        const steps=route(map,...across)
        if(!steps||steps.length!==1||locationY(map,center,crossing)<.84)failures.push({bridge:steps})
        all.push(...across,[center,crossing])
      }
      for(const a of all)for(const b of all){
        const path=route(map,a,b)
        if(!path){failures.push({a,b,map});continue}
        let [x,z]=a
        for(const [u,v] of path){
          const steps=Math.ceil(Math.hypot(u-x,v-z)*51)
          for(let j=0;j<steps;j++){
            const point=[x+(u-x)*j/steps,z+(v-z)*j/steps]
            if(!walkable(map,...point)){
              failures.push({a,b,point,map});break
            }
          }
          x=u;z=v
        }
      }
    }
    return failures
  })
  console.log('Route problems',bad.length,bad.slice(0,3))
  assert.equal(bad.length,0)
  console.log('All destinations, bridge heights, water, railings and solid footprints passed')
  const recover=()=>page.waitForSelector('#recover')
  const back=()=>page.waitForSelector('#recover',{state:'detached'})
  const teleport=async(i,name)=>{
    await page.click('#warp')
    await page.click('[data-planet="'+i+'"]')
    await title(name);await air()
  }
  const stats=()=>page.locator('#meters b').allTextContents()
  if(process.argv.includes('--timed')){
    await teleport(4,'Studio Planet')
    await tap(0);await title('Painting Studio');await air()
    await tap(0);await page.waitForSelector('#print')
    await click('Escape')
    assert.deepEqual(await stats(),['84%','13%'])
    await teleport(5,'Dorm Planet')
    await tap(2);await recover();await snap('fire-rest')
    assert.match(await page.textContent('#score'),/16 energy .*13 stress/)
    const number=async()=>parseFloat((await page.innerText('#hudTime')).match(/[0-9.]+/)[0])
    const start=await number()
    await page.waitForTimeout(650)
    assert.ok(await number()<start)
    await page.click('#recover');await back()
    assert.deepEqual(await stats(),['100%','0%'])
    await teleport(4,'Studio Planet')
    await tap(0);await title('Painting Studio');await air()
    await tap(0);await page.waitForSelector('#print');await click('Escape')
    assert.deepEqual(await stats(),['100%','0%'])
    console.log('Active timer, recovery limits and preserved cost on return passed')
  }else{
    await tap(0);await title('Dorm Room');await air()
    await snap('bedroom-play')
    await tap(0);await recover();await snap('nap')
    await click('Space');await back()
    assert.deepEqual(await stats(),['100%','0%'])
    await tap(1);await title('Dorm Planet');await air()
    await tap(1);await recover()
    assert.match(await page.innerText('#feedback'),/already rested/)
    await snap('meditate');await page.click('#recover');await back()
    await tap(2);await recover();await snap('campfire')
    assert.match(await page.innerText('#feedback'),/already rested/)
    await click('Escape')
    await page.click('#instruction')
    assert.equal(await page.locator('[data-planet]').count(),7)
    await page.click('[data-planet="6"]');await title('Sports Arena');await air()
    await teleport(5,'Dorm Planet')
    assert.match(await page.textContent('#instruction'),/Rested today/)
    await page.click('#endDay');await page.locator('#popup .choices button').last().click()
    await page.waitForSelector('#popup h2:has-text("Incursion")')
    await page.click('#popup .primary')
    await page.waitForSelector('#eyebrow:has-text("Tuesday")');await air()
    await teleport(5,'Dorm Planet')
    assert.match(await page.textContent('#instruction'),/One rest per day/)
    console.log('Nap, pavilion, campfire, shared rest, teleport, incursion and next-day reset passed')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
