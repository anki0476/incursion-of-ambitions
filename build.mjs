import {readFileSync, readdirSync, writeFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'

const dir=fileURLToPath(new URL('.',import.meta.url))
const output=join(dir,'index.html')
const signature='<!doctype html>\n<!-- Sunstone offline scene -->'
if(existsSync(output)&&!readFileSync(output,'utf8').startsWith(signature))throw Error('Refusing to replace an unrelated index.html')
const imports={}
function add(id,js){
  if(!/^[\w-]+$/.test(id)||Object.hasOwn(imports,id))throw Error('Choose a distinct alphanumeric module name for '+id)
  imports[id]='data:text/javascript;base64,'+Buffer.from(js+'\n//# sourceURL=sunstone/'+id+'.js\n').toString('base64')
}
// The radio calls are baked locally so a silent browser or a missing system voice
// cannot change the length of the warning.
const radio={}
for(const file of readdirSync(join(dir,'radio')).filter(f=>f.endsWith('.wav'))){
  const wav=readFileSync(join(dir,'radio',file)),start=wav.indexOf('data')+8
  if(start<8||wav.readUInt32LE(24)!==16000||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)throw Error('Expected a 16 kHz mono PCM wave')
  radio[file.slice(0,-4)]=wav.subarray(start,start+wav.readUInt32LE(start-4)).toString('base64')
}
add('dispatch','export default '+JSON.stringify(radio))
add('three',readFileSync(join(dir,'engine','three.js'),'utf8'))
for(const file of readdirSync(dir).filter(f=>f.endsWith('.js'))){
  const src=readFileSync(join(dir,file),'utf8')
  try{execFileSync(process.execPath,['--input-type=module','--check'],{input:src,stdio:['pipe','ignore','pipe']})}
  catch(e){throw Error(file+'\n'+e.stderr)}
  const body=file==='tour.js'?src.replace('/*screens*/{}',JSON.stringify(Object.fromEntries(
    ['rescue','guided-dorm','observer-map','guided-library','guided-desks'].map(n=>[n,'data:image/webp;base64,'+readFileSync(join(dir,'briefing',n+'.webp')).toString('base64')])
  ))):file==='menu.js'?src.replace('<!--wordmark-->','data:image/svg+xml;base64,'+readFileSync(join(dir,'incursion.svg')).toString('base64')):src
  add(file.slice(0,-3),body.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])\.\/([\w-]+)\.js\2/g,'$1$2$3$2'))
}
if(!imports.scene||!imports.viewer)throw Error('Missing scene.js or viewer.js')
const page=readFileSync(join(dir,'shell.html'),'utf8').replace('<!-- modules -->',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script>')
const windows=Array.from({length:7},(_,j)=>{
  const frame=readFileSync(join(dir,'postcards',j+'.jpg'),'base64')
  return '#game [data-planet="'+j+'"]{--place:url("data:image/jpeg;base64,'+frame+'")}'
}).join('\n')
const bundle=signature+'\n'+page.replace('<!-- styles -->',()=>'<style>'+readFileSync(join(dir,'game.css'),'utf8')+windows+readFileSync(join(dir,'display.css'),'utf8')+'</style>')
writeFileSync(output,bundle)
writeFileSync(join(dir,'play.html'),bundle.replace("import('viewer')","window.playMode=true;import('viewer')"))
console.log('Built',output)
