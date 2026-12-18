import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { Context } from 'hono'
import { db, type Env } from './db'

export type User = {id:string;name:string;role:'doctor'|'patient';password:string;totp:string|null;last_totp:number}
export type App = {Bindings:Env;Variables:{user:User|null}}
export type Ctx = Context<App>
const utf8 = new TextEncoder()
const bytes = (n:number) => crypto.getRandomValues(new Uint8Array(n))
const hex = (value:Uint8Array) => Array.from(value,b=>b.toString(16).padStart(2,'0')).join('')
export const unhex = (value:string) => Uint8Array.from(value.match(/../g) ?? [],x=>parseInt(x,16))
export const random = (size=32) => hex(bytes(size))
export const hash = async (value:string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(value))))
export function equals(a:string,b:string) {
  let difference = a.length ^ b.length
  for(let i=0;i<a.length;i++) difference |= a.charCodeAt(i) ^ (b.charCodeAt(i)||0)
  return difference===0
}
const rounds=100_000
async function pbkdf(password:string,salt:string,iterations:number,pepper?:string) {
  let material: BufferSource=utf8.encode(password)
  if(pepper){
    const secret=await crypto.subtle.importKey('raw',unhex(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign'])
    material=await crypto.subtle.sign('HMAC',secret,material)
  }
  const key = await crypto.subtle.importKey('raw',material,'PBKDF2',false,['deriveBits'])
  return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations},key,256)))
}
export async function hashPassword(secret:string,pepper?:string) {
  const salt=random(16)
  return [rounds,salt,await pbkdf(secret,salt,rounds,pepper)].join('$')
}
export async function verifyPassword(secret:string,value?:string,pepper?:string) {
  const [iterations,salt,reference] = (value ?? [rounds,'0'.repeat(32),'0'.repeat(64)].join('$')).split('$')
  return equals(await pbkdf(secret,salt,Number(iterations),pepper),reference) && !!value
}
// Only explicitly marked imported doctor hashes may use the old local scheme.
export function importedDoctorHash(value?:string){
  const match=value?.match(/^imported-unpeppered-v1\$(100000\$[a-f0-9]{32}\$[a-f0-9]{64})$/)
  return match?.[1]
}
export const local = (c:Ctx) => c.env.LOCAL_DEV === 'yes' && ['localhost','127.0.0.1'].includes(new URL(c.req.url).hostname)
export function passwordPepper(c:Ctx){
  const secret=c.env.PASSWORD_PEPPER
  if(secret && /^[\da-f]{64}$/.test(secret))return secret
  if(local(c))return undefined
  throw new Error('PASSWORD_PEPPER missing')
}
const cookie = (c:Ctx) => local(c) ? 'intimacare_local' : '__Host-intimacare'
export async function currentUser(c:Ctx) {
  const token=getCookie(c,cookie(c))
  if (!token || !/^[\da-f]{64}$/.test(token)) return null
  return db(c.env.DB,'SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?',await hash(token),Date.now()).first<User>()
}
export async function login(c:Ctx,user:User) {
  const token=random(), maxAge=user.role==='doctor'?8*3600:7*86400
  await db(c.env.DB,'INSERT INTO sessions VALUES(?,?,?)',await hash(token),user.id,Date.now()+maxAge*1000).run()
  setCookie(c,cookie(c),token,{path:'/',secure:!local(c),httpOnly:true,sameSite:'Lax',maxAge})
}
export async function logout(c:Ctx) {
  const token=getCookie(c,cookie(c))
  if(token) await db(c.env.DB,'DELETE FROM sessions WHERE token=?',await hash(token)).run()
  deleteCookie(c,cookie(c),{path:'/',secure:!local(c),httpOnly:true,sameSite:'Lax'})
}
export async function limit(c:Ctx,scope:string,maximum:number,period=600_000,identifier?:string) {
  const now=Date.now()
  const address=c.req.header('CF-Connecting-IP') || 'local'
  const key=await hash(scope+'|'+(identifier??address))
  const count=await db(c.env.DB,`INSERT INTO limits VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count`,key,now+period,now,now).first<number>('count')
  return count!==null && count<=maximum
}
export async function captcha(c:Ctx,token?:string) {
  if(local(c) && !c.env.TURNSTILE_SECRET) return true
  if(!c.env.TURNSTILE_SECRET || !token || !c.env.PUBLIC_ORIGIN) return false
  const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:c.env.TURNSTILE_SECRET,response:token})})
  const data=await result.json<{success:boolean;hostname:string}>()
  return data.success && data.hostname===new URL(c.env.PUBLIC_ORIGIN).hostname
}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export function base32(key:Uint8Array) {
  let result='',buffer=0,bits=0
  for(const octet of key){ buffer=(buffer<<8)|octet; bits+=8; while(bits>=5){result+=alphabet[(buffer>>(bits-=5))&31]} }
  if(bits) result+=alphabet[(buffer<<(5-bits))&31]
  return result
}
export function decode32(secret:string) {
  const out:number[]=[]; let buffer=0,bits=0
  for(const c of secret){buffer=(buffer<<5)|alphabet.indexOf(c);bits+=5;if(bits>=8)out.push((buffer>>(bits-=8))&255)}
  return new Uint8Array(out)
}
export async function totp(secret:string,time:number) {
  const key=await crypto.subtle.importKey('raw',decode32(secret),{name:'HMAC',hash:'SHA-1'},false,['sign'])
  const counter=new DataView(new ArrayBuffer(8))
  counter.setBigUint64(0,BigInt(time))
  const signature=new Uint8Array(await crypto.subtle.sign('HMAC',key,counter))
  const offset=signature.at(-1)!&15
  const value=new DataView(signature.buffer).getUint32(offset)&0x7fffffff
  return String(value%1_000_000).padStart(6,'0')
}
export const totpSecret=()=>base32(bytes(20))
async function wrappingKey(c:Ctx) {
  const secret=c.env.TOTP_KEY
  if(secret && /^[\da-f]{64}$/.test(secret)) return crypto.subtle.importKey('raw',unhex(secret),'AES-GCM',false,['encrypt','decrypt'])
  const bootstrap=c.env.BOOTSTRAP_KEY
  if(local(c)&&bootstrap&&bootstrap.length>=24) return crypto.subtle.importKey('raw',unhex(await hash(bootstrap)),'AES-GCM',false,['encrypt','decrypt'])
  throw new Error('TOTP_KEY missing')
}
export async function seal(c:Ctx,value:string) {
  const iv=bytes(12)
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await wrappingKey(c),utf8.encode(value))
  return hex(iv)+'.'+hex(new Uint8Array(encrypted))
}
export async function unseal(c:Ctx,value:string) {
  const [iv,body]=value.split('.')
  return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(iv)},await wrappingKey(c),unhex(body)))
}
