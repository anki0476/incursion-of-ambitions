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
  const sleep=ms=>page.waitForTimeout(ms)
  await snap('walk')
  const routes=await page.evaluate(async()=>{
const {sites}=await import('trails'),{walkable,route,locationY}=await import('walk'),{stations,Week}=await import('missions')
const {dormSpawn}=await import('dorm')
let a = []
for(const [i,[map,pos]] of Object.entries([['campus',[-1.65,8.594]],['labs',[0,10.834]],['arena',[0,8.254]],['plaza',[-4.079,4.367]],['district',[-5.533,7.461]],['dormitory',dormSpawn],['sports',[-3.128,9.316]]])){
 const [x,z]=sites[map],r=route(map,pos,[x,z])
 a.push([map,walkable(map,x,z),locationY(map,x,z),r?.length,stations(map,+i,new Week()).map(t=>route(map,[x,z],[t.x,t.z])?.length||'x')])
}
return a})
  for(const [map,valid,y,out,back] of routes){
    assert.ok(valid&&out&&Number.isFinite(y)&&!back.includes('x'),map)
  }
  console.log('All seven lanterns accessible from spawn with routes back to all outdoor stations')
  const rules=await page.evaluate(async()=>{
    const {Week}=await import('missions')
    const w=new Week()
    const a=w.pair[0],b=w.pair[1]
    const checks=[w.find('campus'),!w.find('campus'),w.reserve===1,!w.extend()]
    w.start(a)
    checks.push(!w.extend())
    w.timer=0;checks.push(w.extend(),w.timer===8,w.reserve===0)
    const e=w.energy
    for(let i=0;i<3;i++)w.complete(a,i)
    w.find('arena');w.timer=0
    checks.push(w.energy===e+6,w.phase==='warp',!w.extend(),w.reserve===1)
    w.arrive(b);w.start(b);w.timer=0
    const other=w.energy
    checks.push(w.extend(),w.timer===8)
    w.mistake(b)
    for(let i=0;i<3;i++)w.complete(b,i)
    checks.push(w.energy===other)
    w.settle();checks.push(w.score===250)
    w.next();checks.push(!w.find('campus'),!w.reserve,!w.misses.size,!w.rebates.size)
    return checks
  })
  assert.ok(rules.every(Boolean),JSON.stringify(rules))
  console.log('Single pickups, spare time, rift exclusion, perfect play, mistakes, next day passed')
  await page.click('#instruction')
  await page.waitForSelector('#popup .plan')
  await snap('decisions');await click('Escape')
  await click('c')
  await page.waitForSelector('#game:not(.following)')
  await snap('overview')
  await click('c');await click('n')
  await page.mouse.move(739,456);await page.mouse.down();await page.mouse.move(788,388,{steps:5});await page.mouse.up()
  await page.mouse.wheel(0,-175);await sleep(480);await snap('spring')
  await click('n')
  await page.mouse.wheel(0,175)
  let count=0
  const collect=async()=>{
    await click('l')
    await page.waitForSelector('#bearing svg:visible')
    await page.click('#instruction')
    count++
    await page.waitForFunction(n=>document.querySelector('#trail span').textContent===n+'/7',count)
    await page.waitForSelector('#bearing svg',{state:'hidden'})
    console.log('Collected '+count+' on '+await page.textContent('h1'))
  }
  await collect()
  await page.waitForSelector('#toast',{state:'hidden'})
  await snap('beside-glasshouse')
  await click('l')
  assert.match(await page.textContent('#toast'),/8s in reserve/)
  await page.setViewportSize({width:390,height:844})
  await page.click('#warp')
  await snap('map-mobile')
  await click('Escape')
  await page.setViewportSize({width:1280,height:720})
  const hop=async n=>{
    await click('t')
    await page.click('[data-planet="'+n+'"]');await air();await sleep(250)
  }
  await click('n')
  for(const n of [0,3,4,2,6,1]){
    await hop(n)
    if(n===1)await click('n')
    await snap('at-'+n)
    if(process.argv.includes('--all'))await collect()
  }
  await hop(5)
  assert.equal(await page.textContent('#trail span'),count+'/7')
  await click('l')
  assert.match(await page.textContent('#toast'),/Found here/)
  await page.setViewportSize({width:390,height:844})
  await page.waitForSelector('#toast',{state:'hidden'})
  await snap('walk-mobile')
  await page.keyboard.down('Shift');await page.keyboard.down('w');await sleep(590)
  await page.keyboard.up('w');await page.keyboard.up('Shift')
  await tap(0);await title('Dorm Room');await air()
  assert.equal(await page.isVisible('#compass'),false)
  await tap(1);await title('Dorm Planet');await air()
  assert.equal(await page.isVisible('#compass'),true)
  assert.deepEqual(errors,[])
  console.log('Follow view, zoom, drag, day/night, overview, sprint, map, pickups, indoor transitions and WebGL passed')
}finally{await browser.close()}
