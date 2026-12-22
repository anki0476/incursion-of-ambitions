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
  const url=pathToFileURL(join(root,'play.html')).href
  const click=s=>page.locator(s).click()
  const key=k=>page.keyboard.press(k)
  const menu=label=>click('#mainMenu button:has-text("'+label+'")')
  const resize=async(width,height)=>{
    await page.setViewportSize({width,height})
    await page.waitForTimeout(220)
  }
  const until=s=>page.waitForSelector(s,{state:'visible'})
  const boot=async()=>{
    await page.goto(url)
    await until('#mainMenu[data-page=home] button')
    assert.equal(await page.locator('#mainMenu img').evaluate(img=>img.complete&&img.naturalWidth>0&&img.src.startsWith('data:image/svg+xml')),true)
  }
  const fits=async selector=>assert.deepEqual(await page.locator(selector).evaluateAll(nodes=>nodes.filter(n=>{
    const r=n.getBoundingClientRect()
    return r.left<0 || r.top<0 || r.bottom>innerHeight || r.right>innerWidth || n.scrollWidth>n.clientWidth+1 || n.scrollHeight>n.clientHeight+1
  }).map(n=>[innerWidth,n.id||n.tagName,n.clientHeight,n.scrollHeight,n.scrollWidth,n.clientWidth])),[],selector)
  const bar=()=>page.locator('#meters b').allTextContents()
  await boot()
  await snap('title-screen')
  await key('ArrowDown');await key('ArrowDown');await key('Enter')
  await until('#mainMenu .manual')
  await key('Escape')
  await menu('Settings')
  await menu('Sound')
  assert.equal(await page.getAttribute('#audio','data-muted'),'true')
  await menu('Camera');await menu('Lighting')
  await snap('settings')
  await menu('Camera');await menu('Lighting');await menu('Lighting')
  await menu('Back');await key('Enter')
  for(let n=0;n<6;n++){
    await until('.tour')
    assert.ok(await page.locator('.tour img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}))
    if(!n)await snap('briefing')
    await fits('.tour button,.tour img')
    await key('Enter')
  }
  await until('#game.following h1:has-text("Dorm Planet")')
  assert.deepEqual(await bar(),['100%','5%'])
  await snap('hud')
  await key('Escape');await click('#popup button:has-text("Title screen")')
  await until('#mainMenu[data-page=home] button:has-text("Continue")')
  await menu('Continue');await until('#game.following')
  await click('#warp')
  await until('#popup .systems')
  await snap('system-map')
  assert.equal(await page.locator('.systems button').count(),7)
  for(const [w,h] of [[1280,720],[844,390],[390,844],[360,640]]){
    await resize(w,h)
    await fits('#popup .panel.wide,#popup .systems button')
    if(w===844)await snap('map-sideways')
  }
  await key('Escape');await resize(1280,720)
  await click('[data-station="2"]')
  await until('#recover')
  await snap('console-task')
  await click('#recover')
  assert.deepEqual(await bar(),['100%','0%'])
  await key('Escape');await click('#popup button:has-text("Title screen")')
  await menu('Continue')
  assert.deepEqual(await bar(),['100%','0%'])
  console.log('Title, help, sound, camera, lighting, start, atlas, campfire, pause and resume passed')
  await page.emulateMedia({reducedMotion:'reduce'})
  await resize(390,844);await boot()
  await snap('title-phone')
  for(const [w,h] of [[320,568],[844,390],[810,840],[390,844]]){
    await resize(w,h);await fits('#mainMenu button, #mainMenu img')
    if(w===810)await snap('title-square')
    await menu('How to play')
    await fits('.tour button,.tour img')
    if(w===320)await snap('briefing-phone')
    await key('Escape')
    await menu('Settings');await fits('#mainMenu button')
    await menu('Back')
  }
  await menu('Endless mode')
  if(await page.locator('.tour').isVisible())await menu('Skip')
  await until('#game.following')
  assert.match(await page.textContent('#eyebrow'),/Wave 1/)
  await snap('hud-phone')
  await key('t');await click('[data-planet="0"]')
  await until('h1:has-text("Library Planet")')
  await page.waitForTimeout(500)
  await snap('library-phone')
  assert.deepEqual(errors,[])
  console.log('Phone, square and landscape menus, endless, reduced motion, travel and offline WebGL passed')
}finally{await browser.close()}
