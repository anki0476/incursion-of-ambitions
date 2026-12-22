import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
copyFileSync('play.html','dist/index.html')
copyFileSync('index.html','dist/explore.html')
