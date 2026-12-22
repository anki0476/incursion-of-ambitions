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
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?labs')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Labs Planet')
  await snap('labs-play')
  const checkPaths=await page.evaluate(async()=>{
    const {route,walkable,locationY}=await import('walk'),{stations}=await import('missions')
    const {bridge,ponds,robotics,neural,quantum,geodesics,auto,data}=await import('labsite')
    const bad=[]
    for(const [x,z] of [[0,1.04],[0,6.922],...ponds,robotics,neural,quantum,...geodesics,auto,data]){
      if(walkable('labs',x,z)||route('labs',[0,10.834],[x,z]))bad.push({x,z,reason:'solid footprint or water accepted'})
    }
    if(locationY('labs',...bridge)<.5)bad.push('bridge height')
    for(const [map,x,z] of [['labs',0,10.834],['training',0,3.49]]){
      const targets=[[x,z],...stations(map,1).map(p=>[p.x,p.z])]
      if(map==='labs')for(const d of [-2.493,0,2.493])targets.push([bridge[0]+d*Math.sin(bridge[2]),bridge[1]+d*Math.cos(bridge[2])])
      for(const a of targets)for(const b of targets){
        const path=route(map,a,b)
        if(!path){bad.push({map,a,b,valid:walkable(map,...b)});continue}
        let [u,v]=a
        for(const [X,Z] of path){
          for(let j=0;j<=245;j++)if(!walkable(map,u+(X-u)*j/245,v+(Z-v)*j/245)){
            bad.push({map,a,b,pos:[u+(X-u)*j/245,v+(Z-v)*j/245]});break
          }
          u=X;v=Z
        }
      }
    }
    return bad
  })
  assert.deepEqual(checkPaths,[])
  console.log('All site and bridge pairs and obstacle checks passed')
  await tap(2)
  assert.match(await page.innerText('#toast'),/Train/)
  await fly({page,focusTask,snap,checkMistake:true})
  await click('j');await title('Arena Planet');await air()
  assert.match(await page.innerText('#hudTime'),/Last chance/i)
  console.log('Training, braking, launch, scoring and teleport passed')
  await page.reload();await page.waitForSelector('body[data-ready=yes]')
  await page.click('#endDay');await page.locator('#popup .choices button').last().click()
  await page.waitForSelector('#instruction:has-text("Incursion")')
  await page.waitForTimeout(1780)
  await snap('labs-impact')
  await page.waitForSelector('#popup h2:has-text("Incursion")')
  const report=await page.innerText('#popup')
  assert.match(report,/Arena\s+Missed ◆◇/i)
  assert.match(report,/Labs\s+Missed ◆◇/i)
  assert.deepEqual(errors,[])
  console.log('Arena and Labs impact and stability loss passed')
}finally{await browser.close()}
