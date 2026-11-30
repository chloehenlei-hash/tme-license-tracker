import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'

const assets = Object.fromEntries(await Promise.all(
  [['/','index.html'],['/app.css','app.css'],['/app.js','app.js']].map(async ([url,file])=>
    [url,await readFile(new URL('../app/'+file,import.meta.url),'utf8')])
))
const source = await readFile(new URL('../worker/index.mjs', import.meta.url),'utf8')
await mkdir('dist/server',{recursive:true})
await mkdir('dist/.openai',{recursive:true})
await writeFile('dist/server/index.js','const assets = '+JSON.stringify(assets)+';\n'+source)
await copyFile('.openai/hosting.json','dist/.openai/hosting.json')
