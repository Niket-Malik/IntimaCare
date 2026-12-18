import { expect, type APIRequestContext } from '@playwright/test'
import { Buffer } from 'node:buffer'

export type GoogleIdentity={sub:string;email:string;name:string;variant?:'wrongIssuer'|'wrongAudience'|'wrongNonce'|'expired'|'unverified'|'wrongSignature'}
export function googleCallback(target:string,identity:GoogleIdentity){
  const redirect=new URL(target)
  expect(redirect.origin).toBe('https://accounts.google.com')
  expect(redirect.searchParams.get('code_challenge_method')).toBe('S256')
  expect(redirect.searchParams.get('scope')).toBe('openid email profile')
  const callback=new URL(redirect.searchParams.get('redirect_uri')!)
  const code=Buffer.from(JSON.stringify({
    nonce:redirect.searchParams.get('nonce'),
    challenge:redirect.searchParams.get('code_challenge'),
    ...identity,
  })).toString('base64url')
  callback.searchParams.set('state',redirect.searchParams.get('state')!)
  callback.searchParams.set('code',code)
  return callback
}
export async function signInGoogle(context:APIRequestContext,identity:GoogleIdentity,opts:{lang?:'en'|'hi'}={}){
  const response=await context.post('/api/auth/google/start',{data:{...opts,lang:opts.lang??'en'}})
  expect(response.ok()).toBeTruthy()
  const {url}=await response.json()
  const callback=googleCallback(url,identity)
  return context.get(callback.href,{maxRedirects:0})
}
