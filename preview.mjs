import observer from './api/observer.mjs'
import {parseEnv} from 'node:util'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

try{
  const vars=parseEnv(await readFile(new URL('.env',import.meta.url),'utf8'))
  if(vars.OPENAI_API_KEY)process.env.OPENAI_API_KEY=vars.OPENAI_API_KEY
}catch(e){if(e.code!=='ENOENT')throw e}
const pages=new Map([['/','play.html'],['/play.html','play.html'],['/explore','index.html'],['/index.html','index.html']])
const server=createServer(async(req,res)=>{
  if(req.url==='/api/observer')return observer(req,res)
  const name=pages.get(req.url.split('?')[0])
  if(!name||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
  try{
    const html=await readFile(new URL(name,import.meta.url))
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':html.length,'cache-control':'no-store'})
    res.end(req.method==='GET'?html:undefined)
  }catch{
    res.writeHead(500)
    res.end('Build both pages first.')
  }
})
server.listen(4185,'127.0.0.1',()=>console.log('Play at http://127.0.0.1:4185/ or explore at http://127.0.0.1:4185/explore'))

