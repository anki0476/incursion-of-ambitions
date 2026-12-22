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
  const focusTask=async(times=2)=>{
    await page.waitForSelector('#strike')
    for(let j=0;j<times;j++){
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
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?sports')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Sports Arena')
  await snap('sports-play')
  const badPaths=await page.evaluate(async()=>{
    const {route,walkable,locationY}=await import('walk'),{stations}=await import('missions')
    const {bridges}=await import('sports'),{local}=await import('stadium')
    const targets=[[-3.128,9.316],...stations('sports',6).map(t=>[t.x,t.z])]
    const bad=[]
    for(const bridge of bridges){
      for(let z of [-2.581,0,2.581])targets.push(local(bridge,0,z))
      if(locationY('sports',...bridge)<.46)bad.push('bridge height')
    }
    for(let p of [[0,1.54],[-9.79,10.192],[12.372,7.153],[-13.534,1.368],[4.937,-14.147],[0,12.74],[0,16.456],[7.548,11.758]]){
      if(walkable('sports',...p)||route('sports',targets[0],p))bad.push({solid:p})
    }
    for(const p of targets)if(!walkable('sports',...p))bad.push({blocked:p})
    if(bad.length)return bad
    for(let a of targets)for(let b of targets){
      const path=route('sports',a,b)
      if(!path){bad.push({a,b});continue}
      let [x,z]=a
      for(const [X,Z] of path){
        for(let j=0;j<=180;j++)if(!walkable('sports',x+(X-x)*j/180,z+(Z-z)*j/180)){
          bad.push({a,b,x,z,X,Z,j});break
        }
        x=X;z=Z
      }
    }
    return bad
  })
  console.log('Route failures',badPaths.length,badPaths.slice(0,3))
  assert.equal(badPaths.length,0)
  console.log('Event routes, three bridges and solid footprints passed')
  await tap(2)
  assert.match(await page.innerText('#toast'),/qualify/)
  const off=()=>page.waitForSelector('#race',{state:'detached'})
  await tap(0)
  await page.waitForSelector('#race')
  await snap('hurdle-start')
  await click('Space')
  for(let i=0;i<3;i++){
    await page.waitForSelector('#feedback:has-text("Jump now")')
    await click('Space')
    await page.waitForSelector('#score:has-text("'+(i+1)+' / 3")')
  }
  await off()
  console.log('Cleared the three hurdles')
  await tap(1)
  await page.waitForSelector('#race')
  await snap('sports-swim')
  for(let i=0;i<8;i++){
    if(i===0)await page.locator('[data-play="0"]').click()
    else await click(i%2?'d':'a')
    await page.waitForTimeout(163)
  }
  await off()
  console.log('Won the swim')
  await tap(2)
  await page.waitForSelector('#race')
  await snap('sports-penalty')
  await click('a')
  await page.waitForSelector('#feedback:has-text("covers the left")')
  await click('a')
  await page.waitForSelector('#feedback:has-text("Saved")')
  await page.waitForSelector('#feedback:has-text("covers the left")')
  await click('d')
  await off()
  await click('j');await title('Labs Planet');await air()
  console.log('Keeper prediction, save, score, and warp to Labs passed')
  await fly({page,focusTask})
  await page.waitForSelector('#popup h2:has-text("Both lives saved")')
  assert.match(await page.innerText('#popup'),/250 PTS/i)
  assert.match(await page.innerText('#popup'),/6 of 6/)
  await page.click('#popup .primary')
  await page.waitForSelector('#eyebrow:has-text("Tuesday")')
  await click('t')
  assert.equal(await page.locator('.planet').count(),7)
  await snap('sports-map')
  console.log('Both rescues, points and map passed')
  await page.reload();await page.waitForSelector('body[data-ready=yes]')
  await page.click('#endDay');await page.locator('#popup .choices button').last().click()
  await page.waitForSelector('#instruction:has-text("Incursion")')
  await page.waitForTimeout(1780)
  await snap('sport-impact')
  await page.waitForSelector('#popup h2:has-text("Incursion")')
  const report=await page.innerText('#popup')
  assert.match(report,/Sports Arena\s+Missed ◆◇/i)
  assert.match(report,/Labs\s+Missed ◆◇/i)
  assert.deepEqual(errors,[])
  console.log('Sports Arena and Labs impact and stability loss passed')
}finally{await browser.close()}
