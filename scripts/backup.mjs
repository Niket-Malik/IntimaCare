import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto'
import { readFile, stat, writeFile } from 'node:fs/promises'

const [action, input, output]=process.argv.slice(2)
const passphrase=process.env.INTIMACARE_BACKUP_KEY
const magic=Buffer.from('INTIMACARE-BACKUP-1\n')
const prefixSize=magic.length+16+12
const limit=510*1024*1024
if(!['encrypt','decrypt'].includes(action)||!input||!output||!passphrase||passphrase.length<32){
  console.error('Usage: node scripts/backup.mjs encrypt|decrypt <input> <new-output>. Set INTIMACARE_BACKUP_KEY to a high-entropy secret first.')
  process.exit(1)
}
try {
  if((await stat(input)).size>limit)throw new Error('Input exceeds the supported file limit.')
  const source=await readFile(input)
  if(action==='encrypt'){
    const salt=randomBytes(16),iv=randomBytes(12)
    const key=scryptSync(passphrase,salt,32,{N:65536,r:8,p:1,maxmem:96*1024*1024})
    const prefix=Buffer.concat([magic,salt,iv])
    const cipher=createCipheriv('aes-256-gcm',key,iv)
    cipher.setAAD(prefix)
    const content=Buffer.concat([prefix,cipher.update(source),cipher.final(),cipher.getAuthTag()])
    await writeFile(output,content,{flag:'wx',mode:0o600})
  }else{
    if(source.length<prefixSize+16||!source.subarray(0,magic.length).equals(magic))throw new Error('Invalid backup format.')
    const prefix=source.subarray(0,prefixSize)
    const salt=prefix.subarray(magic.length,magic.length+16),iv=prefix.subarray(-12)
    const key=scryptSync(passphrase,salt,32,{N:65536,r:8,p:1,maxmem:96*1024*1024})
    const cipher=createDecipheriv('aes-256-gcm',key,iv)
    cipher.setAAD(prefix)
    cipher.setAuthTag(source.subarray(-16))
    const content=Buffer.concat([cipher.update(source.subarray(prefixSize,-16)),cipher.final()])
    await writeFile(output,content,{flag:'wx',mode:0o600})
  }
  console.log('Backup operation complete.')
}catch(error){
  console.error('Backup operation failed. Check the inputs, encryption key, and that the output path is new.')
  process.exitCode=1
}
