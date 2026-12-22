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
  const page=await browser.newPage({viewport:{width:444,height:186},offline:true})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(limit(e.stack||e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(limit(m.text()))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+limit(r.url()))})
  const out=join(root,'postcards')
  mkdirSync(out,{recursive:true})
  const url=pathToFileURL(join(root,'index.html')).href+'?clean&still'
  await page.goto(url)
  await page.waitForSelector('body[data-ready=yes]')
  const names=await page.evaluate(async()=>{
    const {settings:s}=await import('scene')
    const views=[...s.dormViews,...s.artistViews,...s.sportViews,...s.labViews,...s.arenaViews,...s.foodViews,...s.views]
    return [s.views[1],s.labViews[1],s.arenaViews[1],s.foodViews[1],s.artistViews[1],s.dormViews[3],s.sportViews[1]].map(v=>[views.indexOf(v),v.name])
  })
  for(const [id,[shot,name]] of names.entries()){
    await page.goto(url+'&shot='+shot+([1,5].includes(id)?'&night':'&day'))
    await page.waitForSelector('body[data-ready=yes]')
    assert.equal(await page.textContent('#shot'),name)
    await page.screenshot({path:join(out,id+'.jpg'),type:'jpeg',quality:91})
    console.log(name)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
