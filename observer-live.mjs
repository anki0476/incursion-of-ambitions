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
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:false})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(limit(e.stack||e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(limit(m.text()))})
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4185/')&&/^https?:/.test(r.url()))errors.push('Network request '+limit(r.url()))})
  const out=join(root,'renders')
  mkdirSync(out,{recursive:true})
  const snap=name=>page.screenshot({path:join(out,name+'.png')})

  const key=k=>page.keyboard.press(k)
  const until=s=>page.waitForSelector(s)
  const tap=s=>page.locator(s).click()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:4185/')
  await tap('#mainMenu button:has-text("Start game")')
  await tap('.tour button:has-text("Skip")')
  await tap('#observer')
  await until('[data-source]:has-text("OpenAI")')
  console.log(await page.innerText('.dispatch'))
  await snap('observer')
  await tap('#popup .primary')
  await until('.planet.focusWorld')
  const target=await page.getAttribute('.planet.focusWorld','data-planet')
  assert.ok(['4','6'].includes(target))
  await snap('observer-map')
  for(const [width,height] of [[390,844],[844,390],[360,640]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(250)
    console.log(width,await page.locator('#popup .wide').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]))
    if(width===390)await snap('observer-phone')
  }
  await page.setViewportSize({width:1280,height:720})
  await tap('.planet.focusWorld')
  await until('#game h1:has-text("'+(target==='4'?'Studio Planet':'Sports Arena')+'")')
  await page.waitForTimeout(550)
  await tap('[data-station="0"]')
  if(target==='4'){
    await until('#game h1:has-text("Painting Studio")')
    await page.waitForTimeout(480);await tap('[data-station="0"]')
  }
  await until('#hudTime:not([hidden])')
  const timer=await page.textContent('#hudTime')
  console.log('Clock',timer)
  assert.match(timer,/Observer \+8s6[1-8]/)
  await key('Escape')
  await tap('#endDay');await snap('observer-warning')
  await page.locator('#popup .choices button').last().click()
  await until('#broadcast')
  await page.waitForTimeout(2010);await snap('observer-signal')
  await key('Escape')
  await until('#popup [data-recap]')
  await until('[data-source]:has-text("OpenAI")')
  console.log(await page.innerText('[data-recap]'))
  await snap('observer-report')
  await tap('#popup .primary')
  await until('#eyebrow:has-text("Tuesday")')
  await key('o')
  await until('[data-source]:has-text("OpenAI")')
  await snap('observer-day2')
  console.log('Day 2',await page.innerText('.dispatch'))
  assert.deepEqual(errors,[])
  console.log('Browser, model, playable time bonus, broadcast, debrief and next day passed')
}finally{await browser.close()}
