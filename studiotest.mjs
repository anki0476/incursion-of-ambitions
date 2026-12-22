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
  await page.goto(pathToFileURL(join(root,'play.html')).href+'?studio')
  await page.waitForSelector('body[data-ready=yes]')
  await title('Studio Planet')
  await snap('studio-play')
  const checkPaths=await page.evaluate(async()=>{
    const {route,walkable}=await import('walk'),{stations}=await import('missions')
    const {bank}=await import('grounds')
    const bad=[]
    for(const [x,z] of [[0,-.86],[-4.385,-.745],[4.385,-.745],[0,-4.5],[4.68,3.67]]){
      if(walkable('painting',x,z))bad.push({x,z,reason:'furniture'})
    }
    for(const [x,z] of [[0,0],[-12.068,-5.94],[-11.864,6.626],[12.761,-3.622],[11.832,7.01],[4.679,2.009],[0,6.538],[4,bank(4)]]){
      if(walkable('district',x,z)||route('district',[0,8.816],[x,z]))bad.push({x,z,reason:'solid footprint or water accepted'})
    }
    for(const [map,x,z] of [['district',-5.533,7.461],['painting',0,3.49]]){
      const targets=[[x,z],...stations(map,4).map(p=>[p.x,p.z])]
      if(map==='district')for(const u of [-7.65,0,7.65]){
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

  await tap(2)
  assert.match(await page.innerText('#toast'),/Paint/)
  await tap(0);await title('Painting Studio');await air()
  await snap('painting-play')
  await tap(0);await page.waitForSelector('#print')
  await click('2')
  await click('Space')
  await snap('landscape')
  await page.click('#place')
  await tap(1);await title('Studio Planet');await air()
  await tap(2)
  assert.match(await page.innerText('#toast'),/Frame/)
  await tap(1);await page.waitForSelector('#tiles')
  assert.match(await page.innerText('#mat'),/Lagoon/)
  await snap('tiles')
  for(let i=0;i<6;i++){
    const tile=page.locator('[data-piece="'+i+'"]')
    for(let j=0;j<3&&await tile.isEnabled();j++)await click(String(i+1))
  }
  await page.waitForSelector('#tiles',{state:'detached'})
  await tap(2);await page.waitForSelector('#race')
  await page.waitForSelector('#shutter.ready')
  await snap('photo')
  const dimensions=await page.evaluate(async()=>{
    const img=new Image()
    img.src=document.querySelector('#savePrint').href
    await img.decode()
    return [img.width,img.height]
  })
  assert.deepEqual(dimensions,[900,600])
  await page.waitForSelector('#shutter:not(.ready)')
  await page.waitForSelector('#shutter.ready')
  await click('Space')
  await page.waitForSelector('#race',{state:'detached'})
  assert.match(await page.textContent('#warp'),/Sports/)
  console.log('Painting, puzzle, photo, export and rescue passed')
  await click('j');await title('Sports Arena');await air()
  if(process.argv.includes('--both')){
    const off=()=>page.waitForSelector('#race',{state:'detached'})
    await tap(0)
    await page.waitForSelector('#race')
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
    for(let i=0;i<8;i++){
      if(i===0)await page.locator('[data-play="0"]').click()
      else await click(i%2?'d':'a')
      await page.waitForTimeout(163)
    }
    await off()
    console.log('Won the swim')
    await tap(2)
    await page.waitForSelector('#race')
    await click('a')
    await page.waitForSelector('#feedback:has-text("covers the left")')
    await click('a')
    await page.waitForSelector('#feedback:has-text("Saved")')
    await page.waitForSelector('#feedback:has-text("covers the left")')
    await click('d')
    await off()
    await page.waitForSelector('#popup h2:has-text("Both lives saved")')
    assert.match(await page.innerText('#popup'),/250 PTS/i)
    assert.deepEqual(errors,[])
    console.log('Artist and Athlete both saved')
  }else{
    await page.click('#endDay');await page.locator('#popup .choices button').last().click()
    await page.waitForSelector('#instruction:has-text("Incursion")')
    await page.waitForTimeout(1670)
    await snap('studio-impact')
    await page.waitForSelector('#popup h2:has-text("Incursion")')
    const report=await page.innerText('#popup')
    assert.match(report,/Studio\s+Saved ◆◆/i)
    assert.match(report,/Sports Arena\s+Missed ◆◇/i)
    assert.deepEqual(errors,[])
    console.log('Teleport, incursion and correct stability loss passed')
  }
}finally{await browser.close()}
