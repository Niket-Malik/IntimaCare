import { build } from 'esbuild'
import { lstat, mkdir, readdir, writeFile } from 'node:fs/promises'

await mkdir('pages/dist',{recursive:true})
if(!(await lstat('pages/dist')).isDirectory())throw new Error('Pages output must be a real directory')
// Never publish unexpected files from a previous local build.
for(const entry of await readdir('pages/dist',{withFileTypes:true})){
  if(!['_worker.js','_routes.json'].includes(entry.name)||!entry.isFile()){
    throw new Error(`Unexpected Pages output entry: ${entry.name}. Remove it before building.`)
  }
}
await build({entryPoints:['pages/gateway.ts'],bundle:true,outfile:'pages/dist/_worker.js',format:'esm',platform:'browser',target:'es2022',minify:true})
// Every route passes through the same-origin gateway, including PWA assets.
await writeFile('pages/dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:[]})+'\n')
console.log('Built the Pages gateway. No secrets or database files are included.')
