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
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?food&overview')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Food Court Planet')
  await snap('food-play')
  const checkPaths=await page.evaluate(async()=>{
    const {route,walkable}=await import('walk'),{stations}=await import('missions')
    const bad=[]
    for(const [map,x,z] of [['campus',-13.56,5.45],['campus',-13.56,7.644],['plaza',-12.606,-6.296],['plaza',5.094,8.313],['plaza',-12.989,4.664],['plaza',-5.91,12.348],['canteen',-5.361,.531]]){
      if(walkable(map,x,z)||route(map,[0,0],[x,z]))bad.push({map,x,z,reason:'solid footprint accepted'})
    }
    for(const [map,i,x,z] of [['plaza',3,-4.079,4.367],['canteen',3,0,3.49],['room',0,0,3.49],['campus',0,-1.65,8.594]]){
      const targets=[[x,z],...stations(map,i).map(p=>[p.x,p.z])]
      for(const a of targets)for(const b of targets){
        const path=route(map,a,b)
        if(!path){bad.push({map,a,b});continue}
        let [u,v]=a
        for(const [X,Z] of path){
          for(let j=0;j<=180;j++)if(!walkable(map,u+(X-u)*j/180,v+(Z-v)*j/180)){
            bad.push({map,a,b,pos:[u+(X-u)*j/180,v+(Z-v)*j/180]});break
          }
          u=X;v=Z
        }
      }
    }
    return bad
  })
  assert.deepEqual(checkPaths,[])
  await page.mouse.click(139,353)
  assert.match(await page.innerText('#toast'),/path/)
  await tap(2)
  assert.match(await page.innerText('#toast'),/lunch/)
  await tap(0);await title('Dining Hall');await air()
  await snap('dining-play')
  for(let i=0;i<2;i++){
    const selected=await page.getAttribute('#pins .mainPin','data-station')
    await tap(selected)
    await page.waitForSelector('[data-station="'+selected+'"].complete')
  }
  await tap(3);await title('Food Court Planet');await air()
  await tap(1);await focusTask()
  await tap(2);await codeTask()
  await click('j');await title('Library Planet');await air()
  await page.setViewportSize({width:801,height:857})
  await page.mouse.click(138,633)
  assert.match(await page.innerText('#toast'),/path/)
  await page.setViewportSize({width:1280,height:720})
  await tap(0);await title('Reading Room');await air()
  await tap(0);await codeTask();await tap(1);await focusTask();await tap(2);await codeTask()
  assert.match(await page.innerText('#popup'),/250 PTS/i)
  console.log('Roof blocking, all station routes, lunch, coffee, friend, teleport, library and both rescues passed')
  await page.reload();await page.waitForSelector('body[data-ready=yes]')
  await page.click('#endDay');await page.locator('#popup .choices button').last().click()
  await page.waitForSelector('#instruction:has-text("Incursion")')
  await page.waitForTimeout(1780)
  await snap('food-impact')
  await page.waitForSelector('#popup h2:has-text("Incursion")')
  const report=await page.innerText('#popup')
  assert.match(report,/Food Court\s+Missed ◆◇/i)
  assert.match(report,/Library\s+Missed ◆◇/i)
  assert.deepEqual(errors,[])
  console.log('Food court and library incursion and damage passed')
}finally{await browser.close()}
