import { bookingSchema, clinicContentSchema, email, mobile, name, password } from '../shared/validation'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { z } from 'zod'
import { canCancel, clinicNow, hhmm, options, type Appointment } from '../shared/clinic'
import { audit, clinic, clinicSnapshot, db, doctorConfigured, sameClinicRevision } from './db'
import { captcha, currentUser, equals, hash, hashPassword, importedDoctorHash, limit, local, login, logout, passwordPepper, random, seal, totp, totpSecret, unseal, verifyPassword, type App, type Ctx, type User } from './security'
import { dispatchPush, dispatchRequestPush, endpointSchema, pushConfigured, subscriptionSchema } from './push'
import { finishGoogle, startGoogle } from './google'
import { retentionReason, retentionReasons, type RetentionRow } from '../shared/retention'

export const api = new Hono<App>()
const failure = (c:Ctx,code:string,status:400|401|403|404|409|429|503=400) => c.json({error:code},status)
const secret = z.string().regex(/^[\da-f]{64}$/)
const credentials = z.object({identifier:z.string().trim().min(1).max(254),password:z.string().min(1).max(128),code:z.string().max(64).optional()})
const setup = z.object({key:z.string().min(24).max(128),email,name,password,secret:z.string().regex(/^[A-Z2-7]{32}$/).optional(),code:z.string().regex(/^\d{6}$/).optional()})
const changes = (r:D1Result) => Number(r.meta.changes)
const exists = (cause:unknown, needle:string) => cause instanceof Error && cause.message.includes(needle)
const select = 'id,name,mobile,email,date,start,end,state,fee,created_at,updated_at,final_status_at,completed_at'
const doctorSelect=select+',legal_hold,unresolved_issue'

api.use('*', async (c,next)=>{
  c.header('Cache-Control','no-store')
  c.header('X-Robots-Tag','noindex, nofollow')
  if (!['GET','HEAD'].includes(c.req.method)) {
    const configured=local(c)?new URL(c.req.url).origin:c.env.PUBLIC_ORIGIN
    if(!configured || c.req.header('Origin')!==configured || c.req.header('Sec-Fetch-Site')==='cross-site') return failure(c,'origin',403)
    if(c.req.method!=='DELETE' && !c.req.header('Content-Type')?.toLowerCase().startsWith('application/json')) return failure(c,'invalid')
  }
  await next()
})
api.use('*',bodyLimit({maxSize:384_000,onError:c=>c.json({error:'invalid'},413)}))
api.use('*',async(c,next)=>{
  c.set('user',await currentUser(c))
  await next()
})
api.use('/doctor/*', async(c,next)=>{
  if(c.get('user')?.role!=='doctor') return failure(c,'unauthorized',403)
  await next()
})
api.get('/me',c=>{
  const user=c.get('user')
  return c.json({viewer:user?{name:user.name,role:user.role}:null})
})
api.post('/auth/google/start',startGoogle)
api.get('/auth/google/callback',finishGoogle)
api.post('/login',async c=>{
  if(!await limit(c,'login-ip',25)) return failure(c,'rate',429)
  const parsed=credentials.safeParse(await c.req.json())
  if(!parsed.success) return failure(c,'credentials',401)
  const v=parsed.data
  const phone=mobile.safeParse(v.identifier)
  const identifier=phone.success?phone.data:v.identifier.toLowerCase()
  if(!await limit(c,'login-id',10,600_000,identifier)) return failure(c,'rate',429)
  const user=await db(c.env.DB,"SELECT * FROM users WHERE role='doctor' AND (email=? OR mobile=?)",identifier,identifier).first<User>()
  const pepper=passwordPepper(c)
  const legacy=user?.role==='doctor'?importedDoctorHash(user.password):undefined
  if(!await verifyPassword(v.password,legacy??user?.password,legacy?undefined:pepper) || !user) return failure(c,'credentials',401)
  if(user.role==='doctor') {
    if(!v.code) return failure(c,'twoFactor',401)
    if(!user.totp) return failure(c,'credentials',401)
    let verified=false
    if(/^\d{6}$/.test(v.code)){
      const key=await unseal(c,user.totp), current=Math.floor(Date.now()/30_000)
      for(const counter of [current,current-1,current+1]){
        if(counter>user.last_totp && equals(await totp(key,counter),v.code)){
          verified=changes(await db(c.env.DB,'UPDATE users SET last_totp=? WHERE id=? AND last_totp<?',counter,user.id,counter).run())===1
          break
        }
      }
    } else if(secret.safeParse(v.code).success) {
      verified=changes(await db(c.env.DB,"DELETE FROM recovery WHERE hash=? AND user_id=? AND kind='doctor_backup' AND expires>?",await hash(v.code),user.id,Date.now()).run())===1
    }
    if(!verified) return failure(c,'credentials',401)
    if(legacy){
      if(!pepper) return failure(c,'credentials',401)
      const upgraded=await hashPassword(v.password,pepper)
      if(changes(await db(c.env.DB,'UPDATE users SET password=? WHERE id=? AND password=?',upgraded,user.id,user.password).run())!==1)
        return failure(c,'credentials',401)
    }
    await audit(c.env.DB,user.id,'doctor_login').run()
  }
  await logout(c)
  await login(c,user)
  return c.json({role:user.role})
})
api.post('/logout',async c=>{await logout(c);return c.json({ok:true})})

api.post('/setup',async c=>{
  if(!c.env.BOOTSTRAP_KEY || c.env.BOOTSTRAP_KEY.length<24) return failure(c,'missing',404)
  if(!await limit(c,'setup',12)) return failure(c,'rate',429)
  const v=setup.safeParse(await c.req.json())
  if(!v.success||!equals(c.env.BOOTSTRAP_KEY,v.data.key)) return failure(c,'unauthorized',403)
  if(await doctorConfigured(c.env.DB)) return failure(c,'accountExists',409)
  const data=v.data
  if(!data.secret) return c.json({secret:totpSecret()})
  const counter=Math.floor(Date.now()/30_000)
  if(!data.code||!equals(await totp(data.secret,counter),data.code)) return failure(c,'credentials',401)
  const id=random(), now=Date.now(), codes=Array.from({length:8},()=>random())
  const records=await Promise.all(codes.map(async code=>db(c.env.DB,'INSERT INTO recovery VALUES(?,?,?,?)',await hash(code),id,'doctor_backup',now+365*86400_000)))
  try{
    await c.env.DB.batch([
      db(c.env.DB,'INSERT INTO users(id,role,name,email,password,totp,last_totp,created_at) VALUES(?,?,?,?,?,?,?,?)',id,'doctor',data.name,data.email,await hashPassword(data.password,passwordPepper(c)),await seal(c,data.secret),counter,now),
      ...records,audit(c.env.DB,id,'doctor_configured')
    ])
  }catch(cause){
    if(exists(cause,'UNIQUE')&&await doctorConfigured(c.env.DB))return failure(c,'accountExists',409)
    throw cause
  }
  return c.json({codes},201)
})

async function book(c:Ctx,walkIn=false){
  if(!walkIn&&c.env.BOOKING_ENABLED==='no')return failure(c,'unavailable',503)
  if(!walkIn&&!await limit(c,'booking',12))return failure(c,'rate',429)
  const parsed=bookingSchema.safeParse(await c.req.json())
  if(!parsed.success)return failure(c,'invalid')
  const v=parsed.data
  const user=walkIn?null:c.get('user')
  if(user?.role==='doctor')return failure(c,'unauthorized',403)
  const owner=user?.id??null
  const guest=!owner&&!walkIn
  const requestHash=await hash(v.key)
  const guestHash=guest?await hash(v.proof):null
  const payload=await hash(JSON.stringify([owner,guestHash,v.name,v.mobile,v.email,v.date,v.start,v.version,walkIn]))
  const reply=()=>{
    if(!walkIn)c.executionCtx.waitUntil(dispatchRequestPush(c.env,requestHash).catch(()=>undefined))
    return c.json({ok:true,guest},201)
  }
  const existing=await db(c.env.DB,'SELECT payload_hash FROM appointments WHERE request_hash=?',requestHash).first<string>('payload_hash')
  if(existing)return existing===payload?reply():failure(c,'duplicate',409)
  if(guest&&!await captcha(c,v.turnstile)){
    const retry=await db(c.env.DB,'SELECT payload_hash FROM appointments WHERE request_hash=?',requestHash).first<string>('payload_hash')
    return retry===payload ? reply() : failure(c,'captcha')
  }
  const {settings,revision}=await clinicSnapshot(c.env.DB)
  if(v.version!==settings.consentVersion)return failure(c,'consentChanged',409)
  if(!options(settings,v.date).includes(v.start))return failure(c,'schedule',409)
  const id=random(),now=Date.now(),fee=settings.fee===null?'':String(settings.fee)
  const insertion=db(c.env.DB,`INSERT INTO appointments
   (id,user_id,guest_hash,request_hash,payload_hash,name,mobile,email,date,start,end,state,fee,consent_version,created_at,updated_at)
   SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${sameClinicRevision} ON CONFLICT(request_hash) DO NOTHING`,
   id,owner,guestHash,requestHash,payload,v.name,v.mobile,v.email||null,v.date,v.start,v.start+settings.duration,walkIn?'accepted':'pending',fee,v.version,now,now,revision)
  try {
    if(walkIn){
      const actor=c.get('user')!.id
      await c.env.DB.batch([insertion,db(c.env.DB,`INSERT INTO audit(actor,action,subject,created_at)
        SELECT ?, 'walk_in', id, ? FROM appointments WHERE id=?`,actor,now,id)])
    } else await insertion.run()
  } catch(error) {
    if(exists(error,'booking_conflict'))return failure(c,'conflict',409)
    if(exists(error,'UNIQUE'))return failure(c,'duplicate',409)
    throw error
  }
  const stored=await db(c.env.DB,'SELECT payload_hash FROM appointments WHERE request_hash=?',requestHash).first<string>('payload_hash')
  return stored===payload?reply():failure(c,stored?'duplicate':'schedule',409)
}
api.post('/book',c=>book(c))
api.post('/doctor/walk-in',c=>book(c,true))
api.get('/history',async c=>{
  const user=c.get('user')
  if(user?.role!=='patient')return failure(c,'unauthorized',403)
  const result=await db(c.env.DB,'SELECT '+select+' FROM appointment_records WHERE user_id=? ORDER BY created_at DESC LIMIT 100',user.id).all<Appointment>()
  return c.json({items:result.results})
})
async function guestBooking(c:Ctx) {
  const v=z.object({proof:secret}).safeParse(await c.req.json())
  if(!v.success)return null
  return db(c.env.DB,'SELECT '+select+' FROM appointment_records WHERE guest_hash=?',await hash(v.data.proof)).first<Appointment>()
}
api.post('/guest',async c=>{
  if(!await limit(c,'guest',35))return failure(c,'rate',429)
  const item=await guestBooking(c)
  return item?c.json({item}):failure(c,'missing',404)
})
async function cancel(c:Ctx,item:Appointment|null,userId?:string){
  if(!item)return failure(c,'missing',404)
  const settings=await clinic(c.env.DB)
  if(!canCancel(item,settings.cancelHours))return failure(c,'cancelWindow',409)
  const now=Date.now()
  const result=await c.env.DB.batch([
    db(c.env.DB,"UPDATE appointments SET state='cancelled',updated_at=? WHERE id=? AND state=? AND updated_at=? AND NOT EXISTS(SELECT 1 FROM appointment_lifecycle WHERE appointment_id=appointments.id AND final_state='completed')",now,item.id,item.state,item.updated_at),
    db(c.env.DB,`INSERT INTO audit(actor,action,subject,created_at) SELECT ?, 'patient_cancelled', ?, ? WHERE changes()=1`,userId??'guest',item.id,now)
  ])
  if(!changes(result[0]))return failure(c,'conflict',409)
  return c.json({ok:true})
}
api.post('/guest/cancel',async c=>{
  if(!await limit(c,'guest',35))return failure(c,'rate',429)
  return cancel(c,await guestBooking(c))
})
api.post('/history/:id/cancel',async c=>{
  const user=c.get('user')
  if(user?.role!=='patient')return failure(c,'unauthorized',403)
  const item=await db(c.env.DB,'SELECT '+select+' FROM appointment_records WHERE id=? AND user_id=?',c.req.param('id'),user.id).first<Appointment>()
  return cancel(c,item,user.id)
})
api.put('/doctor/content',async c=>{
  const v=clinicContentSchema.safeParse(await c.req.json())
  if(!v.success)return failure(c,v.error.issues.some(issue=>issue.path[0]==='primaryContact'||issue.path[0]==='secondaryContact')?'contactNumberInvalid':v.error.issues.some(issue=>issue.path[0]==='services')?'serviceFieldsInvalid':'invalid')
  const {settings:previous,revision}=await clinicSnapshot(c.env.DB)
  if(JSON.stringify(previous.legal)!==JSON.stringify(v.data.legal)&&previous.consentVersion===v.data.consentVersion) return failure(c,'consentChanged',409)
  const scheduleChanged=JSON.stringify([previous.schedule,previous.holidays,previous.duration,previous.cancelHours])!==JSON.stringify([v.data.schedule,v.data.holidays,v.data.duration,v.data.cancelHours])
  const actor=c.get('user')!.id
  const updated=Math.max(Date.now(),revision+1)
  const saved=await c.env.DB.batch([
    db(c.env.DB,`INSERT INTO content SELECT 1,?,? WHERE ${sameClinicRevision}
      ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at`,JSON.stringify(v.data),updated,revision),
    db(c.env.DB,'INSERT INTO audit(actor,action,created_at) SELECT ?,?,? WHERE changes()=1',actor,'content_changed',updated),
    ...(scheduleChanged?[db(c.env.DB,'INSERT INTO audit(actor,action,created_at) SELECT ?,?,? WHERE changes()=1',actor,'schedule_changed',updated)]:[])
  ])
  if(!changes(saved[0]))return failure(c,'conflict',409)
  return c.json({ok:true})
})
api.get('/doctor/content',async c=>c.json(await clinic(c.env.DB)))
const filters=z.object({from:z.iso.date().optional(),to:z.iso.date().optional(),state:z.enum(['pending','accepted','declined','cancelled','completed']).optional(),q:z.string().max(100).optional(),sort:z.enum(['soon']).optional(),offset:z.coerce.number().int().min(0).max(100000).optional()})
export function csv(value:unknown){
  const text=String(value??'')
  const safe=/^\s*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text)?"'"+text:text
  return '"'+safe.replaceAll('"','""')+'"'
}
async function listing(c:Ctx,exporting=false){
  const v=filters.safeParse(c.req.query())
  if(!v.success)return failure(c,'invalid')
  const {from,to,state,q,offset,sort}=v.data
  const conditions:string[]=[],values:unknown[]=[]
  if(from){conditions.push('date>=?');values.push(from)}
  if(to){conditions.push('date<=?');values.push(to)}
  if(state){conditions.push('state=?');values.push(state)}
  if(q){conditions.push('(instr(lower(name),lower(?))>0 OR instr(mobile,?)>0)');values.push(q,q)}
  const where=conditions.length?' WHERE '+conditions.join(' AND '):''
  const pageSize=exporting?5001:101
  const order=sort==='soon'?'date,start,id':'date DESC,start DESC,id'
  const list=await db(c.env.DB,'SELECT '+doctorSelect+' FROM appointment_records'+where+' ORDER BY '+order+' LIMIT ? OFFSET ?',...values,pageSize,exporting?0:offset??0).all<Appointment>()
  if(!exporting)return c.json({items:list.results.slice(0,100),more:list.results.length>100,today:clinicNow().date})
  if(list.results.length>=pageSize)return failure(c,'exportRange',400)
  await audit(c.env.DB,c.get('user')!.id,'csv_export').run()
  const rows=list.results.map(a=>[a.date,hhmm(a.start),a.name,a.mobile,a.state].map(csv).join(','))
  return c.body(['Date,Time,Name,Mobile,State',...rows].join('\r\n'),200,{'Content-Type':'text/csv; charset=UTF-8','Content-Disposition':'attachment; filename="intimayucare-appointments.csv"'})
}
api.get('/doctor/appointments',c=>listing(c))
api.get('/doctor/appointments/:id',async c=>{
  const id=c.req.param('id')
  if(!/^[a-f0-9]{64}$/.test(id))return failure(c,'missing',404)
  const item=await db(c.env.DB,'SELECT '+doctorSelect+' FROM appointment_records WHERE id=?',id).first<Appointment>()
  return item?c.json({item}):failure(c,'missing',404)
})
api.get('/doctor/export',c=>listing(c,true))
api.get('/doctor/audit',async c=>c.json({items:(await db(c.env.DB,'SELECT action,created_at FROM audit ORDER BY id DESC LIMIT 100').all()).results}))
api.post('/doctor/appointments/:id',async c=>{
  const v=z.object({state:z.enum(['accepted','declined','cancelled','completed'])}).safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  const id=c.req.param('id'), state=v.data.state
  const item=await db(c.env.DB,'SELECT '+select+',user_id FROM appointment_records WHERE id=?',id).first<Appointment & {user_id:string|null}>()
  if(!item)return failure(c,'missing',404)
  if(state==='completed'){
    if(item.state!=='accepted')return failure(c,'conflict',409)
    const now=Date.now()
    const result=await c.env.DB.batch([
      db(c.env.DB,`INSERT INTO appointment_lifecycle(appointment_id,final_state,final_status_at,completed_at)
        SELECT id,'completed',?,? FROM appointments WHERE id=? AND state='accepted'
        AND NOT EXISTS(SELECT 1 FROM appointment_lifecycle WHERE appointment_id=? AND final_state='completed')
        ON CONFLICT(appointment_id) DO UPDATE SET final_state='completed',final_status_at=excluded.final_status_at,completed_at=excluded.completed_at`,now,now,id,id),
      db(c.env.DB,"INSERT INTO audit(actor,action,subject,created_at) SELECT ?,'appointment_completed',?,? WHERE changes()=1",c.get('user')!.id,id,now)
    ])
    return changes(result[0])?c.json({ok:true}):failure(c,'conflict',409)
  }
  if(item.state!=='pending' && !(item.state==='accepted'&&state==='cancelled'))return failure(c,'conflict',409)
  const {settings,revision}=await clinicSnapshot(c.env.DB)
  if(state==='accepted'){
    const duration=item.end-item.start
    const availability=options({...settings,duration},item.date)
    if(!availability.includes(item.start))return failure(c,'schedule',409)
  }
  const now=Date.now()
  try {
    const result=await c.env.DB.batch([
      db(c.env.DB,"UPDATE appointments SET state=?,updated_at=? WHERE id=? AND state=? AND NOT EXISTS(SELECT 1 FROM appointment_lifecycle WHERE appointment_id=appointments.id AND final_state='completed') AND "+sameClinicRevision,state,now,id,item.state,revision),
      db(c.env.DB,'INSERT INTO audit(actor,action,subject,created_at) SELECT ?,?,?,? WHERE changes()=1',c.get('user')!.id,'appointment_'+state,id,now)
    ])
    if(!changes(result[0]))return failure(c,'conflict',409)
  } catch(error) {
    if(exists(error,'booking_conflict'))return failure(c,'conflict',409)
    throw error
  }
  c.executionCtx.waitUntil(dispatchPush(c.env,id).catch(()=>undefined))
  return c.json({ok:true})
})
api.post('/doctor/appointments/:id/holds',async c=>{
  const v=z.strictObject({legal_hold:z.boolean().optional(),unresolved_issue:z.boolean().optional()}).refine(value=>value.legal_hold!==undefined||value.unresolved_issue!==undefined).safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  const id=c.req.param('id'),now=Date.now()
  const results=await c.env.DB.batch([
    db(c.env.DB,`INSERT INTO appointment_lifecycle(appointment_id,legal_hold,unresolved_issue)
      SELECT id,?,? FROM appointments WHERE id=? ON CONFLICT(appointment_id) DO UPDATE
      SET legal_hold=COALESCE(?,legal_hold),unresolved_issue=COALESCE(?,unresolved_issue)`,Number(v.data.legal_hold??false),Number(v.data.unresolved_issue??false),id,v.data.legal_hold===undefined?null:Number(v.data.legal_hold),v.data.unresolved_issue===undefined?null:Number(v.data.unresolved_issue)),
    db(c.env.DB,"INSERT INTO audit(actor,action,subject,created_at) SELECT ?,'retention_hold_changed',?,? WHERE changes()=1",c.get('user')!.id,id,now)
  ])
  return changes(results[0])?c.json({ok:true}):failure(c,'missing',404)
})
api.get('/doctor/retention',async c=>{
  const now=Date.now(),counts=Object.fromEntries(retentionReasons.map(reason=>[reason,0])) as Record<string,number>
  const total=await db(c.env.DB,'SELECT COUNT(*) AS total FROM appointments').first<number>('total')??0
  let scanned=0
  // Bounded, read-only report. Do not return names, contacts or record identifiers.
  while(scanned<Math.min(total,10000)){
    const {results}=await db(c.env.DB,`SELECT a.state,a.final_status_at,a.legal_hold,a.unresolved_issue,
      EXISTS(SELECT 1 FROM appointment_records b WHERE b.id<>a.id AND b.state IN ('pending','accepted')
        AND ((a.user_id IS NOT NULL AND b.user_id=a.user_id) OR b.mobile=a.mobile)) AS related_active
      FROM appointment_records a ORDER BY a.id LIMIT ? OFFSET ?`,Math.min(250,10000-scanned),scanned).all<RetentionRow>()
    if(!results.length)break
    for(const row of results)counts[retentionReason(row,now)]++
    scanned+=results.length
  }
  return c.json({dryRun:true,checkedAt:now,total,scanned,partial:scanned<total,counts,removed:0})
})
// Reject the former destructive date-cutoff operation. This release never purges.
api.post('/doctor/retention',c=>failure(c,'invalid'))
api.put('/push',async c=>{
  const user=c.get('user')
  if(!user)return failure(c,'unauthorized',403)
  if(!pushConfigured(c.env))return failure(c,'unavailable',503)
  const v=subscriptionSchema.safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  if(!await limit(c,'push',12,600_000,user.id))return failure(c,'rate',429)
  const owner=await db(c.env.DB,'SELECT user_id FROM push_subscriptions WHERE endpoint=?',v.data.endpoint).first<string>('user_id')
  if(owner&&owner!==user.id)return failure(c,'pushAccountConflict',409)
  const stored=await db(c.env.DB,`INSERT INTO push_subscriptions VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET
    subscription=excluded.subscription,lang=excluded.lang,created_at=excluded.created_at WHERE user_id=excluded.user_id`,v.data.endpoint,user.id,JSON.stringify({...v.data,origin:new URL(c.req.url).origin}),v.data.lang,Date.now()).run()
  if(!stored.meta.changes)return failure(c,'pushAccountConflict',409)
  return c.json({ok:true})
})
api.post('/push/disable',async c=>{
  const user=c.get('user')
  if(!user)return failure(c,'unauthorized',403)
  const v=z.object({endpoint:endpointSchema}).safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  await db(c.env.DB,'DELETE FROM push_subscriptions WHERE endpoint=? AND user_id=?',v.data.endpoint,user.id).run()
  return c.json({ok:true})
})
api.post('/push/status',async c=>{
  const user=c.get('user')
  if(!user)return failure(c,'unauthorized',403)
  const v=z.object({endpoint:endpointSchema.nullable()}).safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  const subscription=v.data.endpoint?await db(c.env.DB,'SELECT lang FROM push_subscriptions WHERE endpoint=? AND user_id=?',v.data.endpoint,user.id).first<{lang:string}>():null
  return c.json({configured:pushConfigured(c.env),subscribed:!!subscription,lang:subscription?.lang})
})
api.post('/doctor/push/test',async c=>{
  if(!pushConfigured(c.env))return failure(c,'unavailable',503)
  if(!await limit(c,'push-test',5,600_000,c.get('user')!.id))return failure(c,'rate',429)
  const v=z.object({endpoint:endpointSchema}).safeParse(await c.req.json())
  if(!v.success)return failure(c,'invalid')
  const event='test:'+random()
  const inserted=await db(c.env.DB,`INSERT INTO push_deliveries(event,endpoint,kind,created_at)
    SELECT ?,endpoint,'test',? FROM push_subscriptions WHERE endpoint=? AND user_id=?`,event,Date.now(),v.data.endpoint,c.get('user')!.id).run()
  if(!inserted.meta.changes)return failure(c,'missing',404)
  return c.json(await dispatchPush(c.env,undefined,event))
})

