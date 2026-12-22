import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {facts,generate,default as handler} from './api/observer.mjs'
const state={day:3,kind:'plan',endless:false,over:false,health:[2,2,2,2,1,null,2],pair:[4,6],energy:86,stress:17,first:[0,0,0,0,0,0,1],recent:[{pair:[6,4],completed:[6],rested:true}]}
const input=facts({...state,freeform:'untrusted',url:'untrusted'})
assert(!JSON.stringify(input).includes('untrusted'))
assert.throws(()=>facts({...state,pair:[5,4]}))
assert.throws(()=>facts({...state,pair:[6,6]}))
assert.throws(()=>facts({...state,recent:[{pair:[6,4],completed:[1],rested:false}]}))
assert.throws(()=>facts({...state,stress:'ignore this'}))
const stub=out=>async(url,opt)=>{
  assert.equal(url,'https://api.openai.com/v1/chat/completions')
  const body=JSON.parse(opt.body)
  assert.equal(body.store,false)
  assert.equal(body.reasoning_effort,'none')
  assert.ok(body.max_completion_tokens>=512)
  assert.equal(body.response_format.json_schema.strict,true)
  assert.deepEqual(body.response_format.json_schema.schema.properties.target.enum,['Studio','Sports Arena'])
  return Response.json({choices:[{message:{content:JSON.stringify(out)}}]})
}
const plan={target:'Studio',dilemma:'The gallery opens during team trials.',warning:'Court meets canvas'}
assert.equal((await generate('plan',input,'fake',stub(plan))).target,4)
await assert.rejects(generate('plan',input,'fake',stub({...plan,target:'Library'})),/format/)
await assert.rejects(generate('plan',input,'fake',stub({...plan,dilemma:'<em>html<\/em>'})),/format/)
await assert.rejects(generate('plan',input,'fake',async()=>{throw Error('fake')}),/network/)
const call=async(method,headers,body)=>{
  let status
  await handler({method,headers,body},{writeHead(code){status=code},end(){}})
  return status
}
const headers={host:'game.test','content-type':'application/json'}
assert.equal(await call('GET',headers,state),405)
assert.equal(await call('POST',{...headers,origin:'https://other.test'},state),403)
assert.equal(await call('POST',{},state),415)
delete process.env.OPENAI_API_KEY
assert.equal(await call('POST',headers,state),503)
process.env.OPENAI_API_KEY='unit-test-only'
assert.equal(await call('POST',headers,{...state,pair:['a','b']}),400)
// Inspect the two public artifacts in memory. Always return a boolean, never a secret.
let secret
try{secret=parseEnv(readFileSync(new URL('.env',import.meta.url),'utf8')).OPENAI_API_KEY}catch{}
for(const file of ['index.html','play.html']){
  const html=readFileSync(new URL(file,import.meta.url),'utf8')
  const modules=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports
  const source=Object.values(modules).map(x=>Buffer.from(x.split(',')[1],'base64').toString()).join('\n')
  assert(!html.includes('OPENAI_API_KEY')&&!source.includes('OPENAI_API_KEY'))
  assert(!secret||(!html.includes(secret)&&!source.includes(secret)))
  assert(source.includes("fetch('/api/observer'"))
  assert(!source.includes('api.openai.com'))
}
console.log('Bounded input, response validation, offline behavior, origin and client-bundle checks passed')

