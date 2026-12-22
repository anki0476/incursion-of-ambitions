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
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?arena&overview')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Arena Planet')
  await snap('arena-play')
  const checkPaths=await page.evaluate(async()=>{
    const {route,walkable}=await import('walk'),{stations}=await import('missions')
    const {bank}=await import('grounds')
    const bad=[]
    for(const [x,z] of [[0,0],[-12.068,-5.94],[-11.864,6.626],[12.761,-3.622],[11.832,7.01],[4.679,2.009],[0,6.538],[4,bank(4)]]){
      if(walkable('arena',x,z)||route('arena',[0,8.816],[x,z]))bad.push({x,z,reason:'solid footprint or water accepted'})
    }
    for(const [map,x,z] of [['arena',0,8.254],['workshop',0,3.649]]){
      const targets=[[x,z],...stations(map,2).map(p=>[p.x,p.z])]
      if(map==='arena')for(const u of [-7.65,0,7.65]){
        targets.push([u,bank(u)])
        targets.push([u+Math.sign(u)*1.964,bank(u)+(u===0?2.82:1.964)])
      }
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
  await page.mouse.click(175,427)
  assert.match(await page.innerText('#toast'),/path/)
  await tap(2)
  assert.match(await page.innerText('#toast'),/Build/)
  await tap(0);await title('Hackathon Hall');await air()
  await snap('hall-play')
  await tap(0);await page.waitForSelector('#grid')
  await snap('build-demo')
  // Solve the same puzzle presented to the player using the labelled tile directions.
  const solution=await page.evaluate(()=>{
    const tiles=[...document.querySelectorAll('[data-tile]')].map(el=>
      ['north','east','south','west'].reduce((m,d,k)=>m+(el.ariaLabel.includes(d)?1<<k:0),0))
    function solve(n,from,moves){
      if(n<0||n>8||n in moves)return
      let m=tiles[n]
      for(let j=0;j<4;j++,m=((m<<1)&15)|(m>>3)){
        if(!(m&from))continue
        const exit=m^from, plan={...moves,[n]:j}
        if(n===5&&exit===2)return plan
        if((exit===2&&n%3===2)||(exit===8&&n%3===0))continue
        const answer=solve(n+({1:-3,2:1,4:3,8:-1})[exit],({1:4,2:8,4:1,8:2})[exit],plan)
        if(answer)return answer
      }
    }
    return solve(3,8,{})
  })
  assert.ok(solution)
  await click('Space')
  assert.match(await page.innerText('#feedback'),/Open circuit/)
  for(const [n,moves] of Object.entries(solution))for(let j=0;j<moves;j++)await click(String(+n+1))
  await page.waitForSelector('#wires.ready')
  await page.click('#strike')
  await tap(1);await title('Arena Planet');await air()
  await tap(1);await page.waitForSelector('.uploads')
  await snap('submit')
  for(const file of ['Game link','Public repo','Demo video'])await page.getByRole('button',{name:new RegExp(file)}).click()
  await tap(2);await focusTask(3)
  await click('j');await title('Library Planet');await air()
  await tap(0);await title('Reading Room');await air()
  await tap(0);await codeTask();await tap(1);await focusTask();await tap(2);await codeTask()
  assert.match(await page.innerText('#popup'),/250 PTS/i)
  console.log('Hall, circuit, submission, pitch, teleport and both rescues passed')
  await page.reload();await page.waitForSelector('body[data-ready=yes]')
  await page.click('#endDay');await page.locator('#popup .choices button').last().click()
  await page.waitForSelector('#instruction:has-text("Incursion")')
  await page.waitForTimeout(1780)
  await snap('arena-impact')
  await page.waitForSelector('#popup h2:has-text("Incursion")')
  const report=await page.innerText('#popup')
  assert.match(report,/Arena\s+Missed ◆◇/i)
  assert.match(report,/Library\s+Missed ◆◇/i)
  assert.deepEqual(errors,[])
  console.log('Arena and Library impact and stability loss passed')
}finally{await browser.close()}
