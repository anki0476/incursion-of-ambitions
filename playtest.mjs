import {fly} from './lab-run.mjs'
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
  page.setDefaultTimeout(15000)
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
  const codeTask=async()=>{
    await page.waitForSelector('#answer')
    const keys=await page.locator('#answer b').allTextContents()
    const options=await page.locator('[data-hit]').allTextContents()
    for(const key of keys)await page.locator('[data-hit="'+options.indexOf(key)+'"]').click()
    await page.waitForSelector('#answer',{state:'detached'})
  }
  const focusTask=async()=>{
    await page.waitForSelector('#strike')
    for(let j=0;j<2;j++){
      await page.waitForFunction(()=>{
        const z=document.querySelector('#gauge i').getBoundingClientRect()
        const q=document.querySelector('#gauge b').getBoundingClientRect()
        return Math.abs(z.x+z.width/2-q.x-q.width/2)<z.width*.23
      })
      await click('Space')
      await page.waitForTimeout(205)
    }
    await page.waitForSelector('#strike',{state:'detached'})
  }
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?library')
  await page.waitForSelector('body[data-ready=yes]')
  await snap('campus-play')
  await click('Space');await title('Reading Room');await air()
  await snap('reading-play')
  await tap(3);await title('Library Planet');await air()
  await tap(0);await title('Reading Room');await air()
  await tap(0);await codeTask();await tap(1);await focusTask();await tap(2);await codeTask()
  await click('j');await title('Labs Planet');await air()
  await snap('lab-play')
  await fly({page,focusTask})
  assert.match(await page.innerText('#popup'),/250 PTS/i)
  await page.click('#popup .primary')
  await click('t');await snap('planet-map')
  await page.click('[data-planet="5"]');await title('Dorm Planet');await air()
  await tap(0);await title('Dorm Room');await air()
  await tap(0);await page.click('#recover');await page.waitForSelector('#instruction:has-text("Rested today")')
  console.log('Entry, exit, all three stations, teleport, second rescue and rest passed')
  // On a fresh day, deliberately miss the eight-second transfer window.
  await page.reload()
  await page.waitForSelector('body[data-ready=yes]')
  await click('t');await page.click('[data-planet="1"]')
  await title('Labs Planet');await air();await fly({page,focusTask})
  await page.waitForSelector('#instruction:has-text("Incursion")',{timeout:27000})
  await page.waitForTimeout(2170)
  await snap('incursion')
  await page.waitForSelector('#popup h2:has-text("Incursion")')
  const report=await page.innerText('#popup')
  assert.match(report,/Library\s+Missed ◆◇/i)
  assert.match(report,/Labs\s+Saved ◆◆/i)
  await page.locator('#popup .primary').click()
  await page.waitForSelector('#eyebrow:has-text("Tuesday")')
  await click('t')
  assert.match(await page.innerText('[data-planet="0"]'),/◆◇/)
  assert.deepEqual(errors,[])
  console.log('Timed incursion, correct diamond loss, and Tuesday progression passed')
}finally{await browser.close()}
