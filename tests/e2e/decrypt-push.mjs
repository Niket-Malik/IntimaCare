import { createDecipheriv, createPublicKey, diffieHellman, hkdfSync } from 'node:crypto'
export function decryptPush(body,privateKey,publicKey,auth){
  const salt=body.subarray(0,16),length=body[20]
  const sender=body.subarray(21,21+length)
  const key=createPublicKey({key:{kty:'EC',crv:'P-256',x:sender.subarray(1,33).toString('base64url'),y:sender.subarray(33).toString('base64url')},format:'jwk'})
  const shared=diffieHellman({privateKey,publicKey:key})
  const info=Buffer.concat([Buffer.from('WebPush: info\0'),publicKey,sender])
  const ikm=Buffer.from(hkdfSync('sha256',shared,auth,info,32))
  const cek=Buffer.from(hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16))
  const nonce=Buffer.from(hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12))
  const encrypted=body.subarray(21+length)
  const cipher=createDecipheriv('aes-128-gcm',cek,nonce)
  cipher.setAuthTag(encrypted.subarray(-16))
  const output=Buffer.concat([cipher.update(encrypted.subarray(0,-16)),cipher.final()])
  let last=output.length-1
  while(output[last]===0)last--
  if(output[last]!==2)throw Error('Invalid Web Push padding')
  return JSON.parse(output.subarray(0,last).toString())
}
