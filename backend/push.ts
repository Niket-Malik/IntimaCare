import { z } from 'zod'
import { buildPushPayload } from '@block65/webcrypto-web-push'
import { db, type Env } from './db'

export const endpointSchema=z.url().max(1000).refine(value=>{
  const url=new URL(value)
  const host=url.hostname
  const allowed=host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||
    host==='web.push.apple.com'||host.endsWith('.push.apple.com')||
    host==='notify.windows.com'||host.endsWith('.notify.windows.com')
  return url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&!url.hash&&allowed
})
const base64url=z.string().regex(/^[\w-]+$/)
export const subscriptionSchema=z.object({
  endpoint:endpointSchema,lang:z.enum(['en','hi']),
  expirationTime:z.number().nullable().optional().default(null),
  keys:z.object({
    p256dh:base64url.length(87).refine(v=>decode(v)[0]===4),
    auth:base64url.length(22),
  }),
})
function decode(value:string){
  return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
}
export const pushConfigured=(env:Env)=>!!(env.VAPID_PUBLIC&&env.VAPID_PRIVATE&&env.VAPID_SUBJECT)
type Delivery={event:string;endpoint:string;appointment_id:string|null;kind:'new'|'accepted'|'declined'|'test';subscription:string;subscription_created_at:number;lang:'en'|'hi'}

export async function dispatchPush(env:Env,appointmentId?:string,event?:string){
  if(!pushConfigured(env))return {sent:0,failed:0}
  const {results}=await db(env.DB,`SELECT d.*,s.subscription,s.created_at AS subscription_created_at,s.lang FROM push_deliveries d
    JOIN push_subscriptions s ON s.endpoint=d.endpoint
    WHERE d.state='pending' AND ${event?'d.event=?':'d.appointment_id=?'}`,event??appointmentId).all<Delivery>()
  const counts={sent:0,failed:0}
  // A claim is permanent. A network timeout may follow acceptance by the provider, so it is not resent.
  await Promise.allSettled(results.map(async job=>{
    const claimed=await db(env.DB,"UPDATE push_deliveries SET state='sending' WHERE event=? AND endpoint=? AND state='pending'",job.event,job.endpoint).run()
    if(!claimed.meta.changes)return
    let status=0,ok=false
    try{
      const stored=JSON.parse(job.subscription)
      if(env.PUBLIC_ORIGIN&&typeof stored.origin==='string'&&stored.origin!==env.PUBLIC_ORIGIN)throw new Error('Subscription origin is not authorized')
      const subscription=subscriptionSchema.parse({...stored,lang:job.lang})
      const path=job.kind==='new'?'/'+job.lang+'/dashboard#appointment='+job.appointment_id:
        '/'+job.lang+(job.kind==='test'?'/dashboard':'/portal')
      const payload=await buildPushPayload({
        data:JSON.stringify({kind:job.kind,lang:job.lang,url:path,event:job.event}),
        options:{ttl:300},
      },subscription,{publicKey:env.VAPID_PUBLIC!,privateKey:env.VAPID_PRIVATE!,subject:env.VAPID_SUBJECT!})
      const response=await fetch(job.endpoint,{...payload,redirect:'manual',signal:AbortSignal.timeout(8000)})
      status=response.status
      ok=response.ok
      // A device may re-register while the provider request is in flight.
      if(status===404||status===410)await db(env.DB,'DELETE FROM push_subscriptions WHERE endpoint=? AND created_at=? AND subscription=?',job.endpoint,job.subscription_created_at,job.subscription).run()
    }catch{/* Keep payloads and subscriptions out of application logs. */}
    await db(env.DB,'UPDATE push_deliveries SET state=?,http_status=? WHERE event=? AND endpoint=?',ok?'sent':'failed',status,job.event,job.endpoint).run()
    if(ok)counts.sent++;else counts.failed++
  }))
  return counts
}
export async function dispatchRequestPush(env:Env,requestHash:string){
  const id=await db(env.DB,'SELECT id FROM appointments WHERE request_hash=?',requestHash).first<string>('id')
  if(id)await dispatchPush(env,id)
}
