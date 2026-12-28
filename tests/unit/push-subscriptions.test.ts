import {readFile} from 'node:fs/promises'
import {generateKeyPairSync, randomBytes} from 'node:crypto'
import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import {unstable_splitSqlQuery} from 'wrangler'
import {describe,expect,it,vi} from 'vitest'
import {api} from '../../backend/api'
import {dispatchPush} from '../../backend/push'
import {hash} from '../../backend/security'
import type {Env} from '../../backend/db'
import gateway from '../../pages/gateway'

const origin='https://intimayucare.com'
const retired='https://intimacare-clinic.pages.dev'
const endpoint=(device:string)=>'https://fcm.googleapis.com/fcm/send/'+device
function keyPair(){
  const key=generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'jwk'})
  return {publicKey:Buffer.concat([Buffer.from([4]),Buffer.from(key.x!,'base64url'),Buffer.from(key.y!,'base64url')]).toString('base64url'),privateKey:key.d!}
}

describe('isolated notification subscription lifecycle',()=>{
  it('validates origin, preserves unknown devices, suppresses foreign deliveries and removes only expired snapshots',async()=>{
    const simulator=new Miniflare(convertV4MiniflareOptions({modules:true,script:'export default {fetch(){return new Response(null)}}',compatibilityDate:'2026-02-01',d1Databases:{DB:'isolated-push-cleanup'}}))
    try{
      const database=await simulator.getD1Database('DB') as unknown as D1Database
      for(const file of ['0001_initial.sql','0005_push_delivery.sql']){
        const sql=await readFile('migrations/'+file,'utf8')
        await database.batch(unstable_splitSqlQuery(sql).map(statement=>database.prepare(statement)))
      }
      const vapid=keyPair(),receiver=keyPair(),token=randomBytes(32).toString('hex')
      const env={DB:database,PUBLIC_ORIGIN:origin,VAPID_PUBLIC:vapid.publicKey,VAPID_PRIVATE:vapid.privateKey,VAPID_SUBJECT:'mailto:test@example.test'} as Env
      await database.prepare("INSERT INTO users(id,role,name,password,created_at) VALUES('fixture','doctor','Fixture','fixture',?)").bind(Date.now()).run()
      await database.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await hash(token),'fixture',Date.now()+60_000).run()
      const register=(device:string,requestOrigin=origin,bodyOrigin=origin)=>api.fetch(new Request(origin+'/push',{method:'PUT',headers:{Origin:requestOrigin,'Content-Type':'application/json',Cookie:'__Host-intimacare='+token},body:JSON.stringify({endpoint:endpoint(device),lang:'en',origin:bodyOrigin,keys:{p256dh:receiver.publicKey,auth:randomBytes(16).toString('base64url')}})}),env)
      const devices=['current','unknown','foreign','expired404','expired410','temporary','refreshed']
      const get=(device:string)=>database.prepare('SELECT subscription,created_at FROM push_subscriptions WHERE endpoint=?').bind(endpoint(device)).first<{subscription:string;created_at:number}>()
      for(const device of devices)expect((await register(device,origin,retired)).status).toBe(200)
      expect(JSON.parse((await get('current'))!.subscription).origin).toBe(origin)
      expect((await register('blocked',retired)).status).toBe(403)
      expect(await get('blocked')).toBeNull()
      const backend=vi.fn()
      expect((await gateway.fetch(new Request(retired+'/api/push',{method:'PUT'}),{PUBLIC_ORIGIN:origin,GATEWAY_ENABLED:'yes',BACKEND:{fetch:backend}})).status).toBe(410)
      expect(backend).not.toHaveBeenCalled()
      await database.prepare("UPDATE push_subscriptions SET subscription=json_remove(subscription,'$.origin') WHERE endpoint=?").bind(endpoint('unknown')).run()
      await database.prepare("UPDATE push_subscriptions SET subscription=json_set(subscription,'$.origin',?) WHERE endpoint=?").bind(retired,endpoint('foreign')).run()
      await database.prepare("INSERT INTO push_deliveries(event,endpoint,kind,created_at) SELECT 'fixture',endpoint,'test',? FROM push_subscriptions").bind(Date.now()).run()
      const calls:string[]=[]
      vi.stubGlobal('fetch',vi.fn(async (input:string)=>{
        const device=input.split('/').at(-1)!
        calls.push(device)
        if(device==='refreshed'){
          // Re-register the endpoint before the old delivery returns Gone.
          expect((await register(device)).status).toBe(200)
          return new Response(null,{status:410})
        }
        return new Response(null,{status:device==='expired404'?404:device==='expired410'?410:device==='temporary'?503:201})
      }))
      await Promise.all([dispatchPush(env,undefined,'fixture'),dispatchPush(env,undefined,'fixture')])
      expect(calls.sort()).toEqual(['current','expired404','expired410','refreshed','temporary','unknown'])
      expect(await get('expired404')).toBeNull()
      expect(await get('expired410')).toBeNull()
      for(const device of ['current','unknown','foreign','temporary','refreshed'])expect(await get(device)).not.toBeNull()
      expect(await database.prepare("SELECT COUNT(*) AS n FROM push_deliveries WHERE state='sent'").first('n')).toBe(2)
      await dispatchPush(env,undefined,'fixture')
      expect(calls).toHaveLength(6)
    }finally{vi.unstubAllGlobals();await simulator.dispose()}
  },30_000)
})
