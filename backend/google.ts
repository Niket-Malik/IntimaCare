import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { z } from 'zod'
import { email } from '../shared/validation'
import type { Lang } from '../shared/clinic'
import { db } from './db'
import { hash, limit, local, login, logout, random, type Ctx, type User } from './security'

const issuer='https://accounts.google.com'
const tokenEndpoint='https://oauth2.googleapis.com/token'
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'),{timeoutDuration:8000})
const lifetime=10*60
const token=z.string().regex(/^[0-9a-f]{64}$/)
const startInput=z.strictObject({lang:z.enum(['en','hi'])})
const identity=z.object({sub:z.string().min(1).max(255),email,email_verified:z.literal(true),name:z.string().trim().max(500).optional()})
const tokenReply=z.object({id_token:z.string().max(12000)})
type Identity=z.infer<typeof identity>
type Attempt={verifier:string;nonce:string;lang:Lang}

function settings(c:Ctx){
  const {GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret,PUBLIC_ORIGIN}=c.env
  const where=new URL(c.req.url)
  const origin=local(c)?where.origin:PUBLIC_ORIGIN
  if(!id||!secret||!origin||where.origin!==origin||(!local(c)&&where.protocol!=='https:'))return null
  return {id,secret,redirect:origin+'/api/auth/google/callback'}
}

const cookieName=(c:Ctx)=>local(c)?'intimacare_google_local':'__Host-intimacare-google'
const cookieOptions=(c:Ctx)=>({path:'/',secure:!local(c),httpOnly:true,sameSite:'Lax' as const})
const error=(c:Ctx,code:string,status:400|403|404|429|503)=>c.json({error:code},status)
const retry=(c:Ctx,lang:Lang,reason:string)=>c.redirect('/'+lang+'/login?google='+reason,303)

export async function startGoogle(c:Ctx){
  const config=settings(c)
  if(!config)return error(c,'googleUnavailable',503)
  if(c.get('user')?.role==='doctor')return error(c,'unauthorized',403)
  if(!await limit(c,'google-start',25))return error(c,'rate',429)
  const input=startInput.safeParse(await c.req.json())
  if(!input.success)return error(c,'invalid',400)
  const {lang}=input.data
  const state=random(),browser=random(),verifier=random(),nonce=random(),now=Date.now()
  const challenge=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
  const challengeText=btoa(String.fromCharCode(...challenge)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  await c.env.DB.batch([
    db(c.env.DB,'DELETE FROM google_attempts WHERE expires<=?',now),
    db(c.env.DB,'INSERT INTO google_attempts(state_hash,browser_hash,verifier,nonce,lang,expires) VALUES(?,?,?,?,?,?)',
      await hash(state),await hash(browser),verifier,nonce,lang,now+lifetime*1000)
  ])
  setCookie(c,cookieName(c),browser,{...cookieOptions(c),maxAge:lifetime})
  const target=new URL('/o/oauth2/v2/auth',issuer)
  target.search=new URLSearchParams({
    client_id:config.id,redirect_uri:config.redirect,response_type:'code',scope:'openid email profile',
    state,nonce,code_challenge:challengeText,code_challenge_method:'S256',prompt:'select_account',hl:lang,
  }).toString()
  return c.json({url:target.href})
}

async function getGoogleIdentity(config:NonNullable<ReturnType<typeof settings>>,code:string,attempt:Attempt){
  const response=await fetch(tokenEndpoint,{
    method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),
    body:new URLSearchParams({
      grant_type:'authorization_code',client_id:config.id,client_secret:config.secret,redirect_uri:config.redirect,
      code,code_verifier:attempt.verifier,
    }),
  })
  if(!response.ok)throw new Error('Google token exchange rejected')
  const {id_token}=tokenReply.parse(await response.json())
  const {payload}=await jwtVerify(id_token,googleKeys,{
    issuer:[issuer,'accounts.google.com'],audience:config.id,algorithms:['RS256'],
    requiredClaims:['exp','iat','nonce','sub'],maxTokenAge:'10 minutes',clockTolerance:30,
  })
  if(payload.nonce!==attempt.nonce||(Array.isArray(payload.aud)||payload.azp!==undefined)&&payload.azp!==config.id){
    throw new Error('Google token context mismatch')
  }
  return identity.parse(payload)
}

async function findOrCreatePatient(d:D1Database,id:Identity){
  const userQuery="SELECT * FROM users WHERE role='patient' AND google_sub=?"
  const existing=await db(d,userQuery,id.sub).first<User>()
  if(existing)return existing
  // A conflicting email must never grant access to an existing record.
  const created=await db(d,`INSERT INTO users(id,role,name,email,password,created_at,google_sub)
    VALUES(?,'patient',?,?,'',?,?) ON CONFLICT DO NOTHING RETURNING id,name,role,password,totp,last_totp`,
    random(),id.name?.slice(0,100)||id.email,id.email,Date.now(),id.sub).first<User>()
  return created??db(d,userQuery,id.sub).first<User>()
}

export async function finishGoogle(c:Ctx){
  const config=settings(c)
  const state=c.req.query('state'), browser=getCookie(c,cookieName(c))
  const preferred=getCookie(c,'intimacare_lang')==='hi'?'hi':'en'
  if(!config)return retry(c,preferred,'googleUnavailable')
  if(!state||!browser||!token.safeParse(state).success||!token.safeParse(browser).success)return retry(c,preferred,'googleFailed')
  const attempt=await db(c.env.DB,`DELETE FROM google_attempts WHERE state_hash=? AND browser_hash=? AND expires>?
    RETURNING verifier,nonce,lang`,await hash(state),await hash(browser),Date.now()).first<Attempt>()
  if(!attempt)return retry(c,preferred,'googleFailed')
  deleteCookie(c,cookieName(c),cookieOptions(c))
  if(c.get('user')?.role==='doctor')return c.redirect('/'+attempt.lang+'/dashboard',303)
  const code=c.req.query('code')
  if(c.req.query('error')||!code||code.length>2048)return retry(c,attempt.lang,c.req.query('error')==='access_denied'?'googleCancelled':'googleFailed')
  let id:Identity
  try{id=await getGoogleIdentity(config,code,attempt)}
  catch{return retry(c,attempt.lang,'googleFailed')}
  const user=await findOrCreatePatient(c.env.DB,id)
  if(!user)return retry(c,attempt.lang,'googleFailed')
  await logout(c)
  await login(c,user)
  return c.redirect('/'+attempt.lang+'/portal',303)
}
