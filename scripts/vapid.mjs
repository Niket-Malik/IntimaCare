import { generateKeyPairSync } from 'node:crypto'
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const {x,y,d}=privateKey.export({format:'jwk'})
const raw=Buffer.concat([Buffer.from([4]),Buffer.from(x,'base64url'),Buffer.from(y,'base64url')])
console.log('VAPID_PUBLIC='+raw.toString('base64url'))
console.log('VAPID_PRIVATE='+d)
