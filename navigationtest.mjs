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
  await page.emulateMedia({reducedMotion:'reduce'})
  const at=text=>page.waitForSelector('#game h1:has-text("'+text+'")')
  const key=k=>page.keyboard.press(k)
  const wait=ms=>page.waitForTimeout(ms)
  const arrow=()=>page.getAttribute('#routeArrow','title')
  const go=async label=>{
    await page.waitForSelector('#routeArrow:visible')
    assert.match(await arrow(),new RegExp(label,'i'))
    await page.click('#routeArrow')
  }
  const hop=async (n,label)=>{
    await key('t');await page.click('[data-planet="'+n+'"]')
    await at(label);await wait(320)
  }
  const inspect=async(label)=>{
    const faults=await page.evaluate(()=>{
      const nodes=[...document.querySelectorAll('#pins button,#routeArrow')]
      return nodes.map(el=>{
        const r=el.getBoundingClientRect()
        if(el.hidden)return 'hidden '+el.title
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return r.left>=-1&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&el.contains(hit)?null:el.outerHTML.slice(0,90)
      }).filter(Boolean)
    })
    assert.deepEqual(faults,[],label)
  }
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?play')
  await at('Dorm')
  await inspect('Dorm')
  await snap('guided-dorm')
  const dir=()=>page.locator('#routeArrow svg').evaluate(el=>el.style.transform)
  const before=await dir()
  await page.mouse.move(551,350);await page.mouse.down();await page.mouse.move(705,344,{steps:4});await page.mouse.up()
  await wait(280);assert.notEqual(await dir(),before)
  await key('l');assert(!await page.isVisible('#routeArrow'))
  await key('l');await go('enter dorm');await at('Dorm Room');await wait(300)
  await inspect('Bedroom');await snap('guided-bedroom')
  await page.click('[data-station="1"]');await at('Dorm Planet')
  for(const [n,name] of [[0,'Library Planet'],[1,'Labs Planet'],[3,'Food Court Planet'],[2,'Arena Planet'],[4,'Studio Planet'],[6,'Sports Arena'],[5,'Dorm Planet']]){
    await hop(n,name)
    for(const [width,height] of [[1280,720],[390,844],[844,390],[642,684]]){
      await page.setViewportSize({width,height});await wait(160)
      await inspect(name+' '+width)
      if(width===390)await snap('map-route-'+n)
    }
    console.log(name,await arrow())
  }
  await page.setViewportSize({width:1280,height:720})
  await hop(0,'Library Planet')
  await snap('guided-library')
  await go('library');await at('Reading Room')
  await wait(350);await snap('guided-desks')
  await inspect('Reading Room')
  await go('find sources');await page.waitForSelector('#popup #answer')
  await key('Escape');await page.click('[data-station="3"]');await at('Library Planet')
  assert.deepEqual(errors,[])
  console.log('All seven outdoor worlds, mobile targets, orbit, lantern priority and room navigation passed')
}finally{await browser.close()}
