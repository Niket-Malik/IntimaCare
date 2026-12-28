import { describe,it,expect,vi } from 'vitest'
import gateway,{type GatewayEnv} from '../../pages/gateway'

const origin='https://intimayucare.com'
function environment(){
  const fetch=vi.fn(async()=>new Response('ok',{headers:{'Cache-Control':'public, max-age=60'}}))
  return {PUBLIC_ORIGIN:origin,GATEWAY_ENABLED:'yes',BACKEND:{fetch}} as GatewayEnv&{BACKEND:{fetch:typeof fetch}}
}
describe('Pages gateway trust boundary',()=>{
  it('keeps a closed launch, missing binding and preview origins away from the backend',async()=>{
    const env=environment()
    expect((await gateway.fetch(new Request(origin+'/en'),{...env,GATEWAY_ENABLED:'no'})).status).toBe(503)
    expect((await gateway.fetch(new Request(origin+'/api/book'),{...env,BACKEND:undefined})).status).toBe(503)
    const preview=await gateway.fetch(new Request('https://preview.intimacare-clinic.pages.dev/api/auth/google/callback?code=private'),env)
    expect(preview.status).toBe(421)
    expect(preview.headers.get('location')).toBeNull()
    expect(preview.headers.get('cache-control')).toBe('no-store')
    expect(env.BACKEND.fetch).not.toHaveBeenCalled()
  })
  it('permanently retires only the exact hostname before all backend operations',async()=>{
    const env=environment()
    const paths=['/','/en','/hi','/hi/login','/en/doctor-login','/en/dashboard','/hi/portal','/api/me','/api/auth/google/callback?code=private','/api/push','/sw.js','/manifest.webmanifest','/icon-192.png','/assets/file.js','/sitemap.xml','/robots.txt','/unknown?fixture=1']
    for(const path of paths)for(const agent of ['Mozilla/5.0','Googlebot']){
      const response=await gateway.fetch(new Request('https://intimacare-clinic.pages.dev'+path,{headers:{'User-Agent':agent}}),env)
      expect(response.status).toBe(410)
      expect(response.headers.get('Location')).toBeNull()
      expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
      expect(response.headers.get('Cache-Control')).toBe('no-store')
      expect(await response.text()).toBe('Gone')
    }
    for(const method of ['HEAD','POST','PUT','DELETE','OPTIONS']){
      const response=await gateway.fetch(new Request('https://intimacare-clinic.pages.dev/api/push',{method}),{...env,BACKEND:undefined})
      expect(response.status).toBe(410)
      expect(response.headers.get('Location')).toBeNull()
    }
    expect((await gateway.fetch(new Request('https://other.example/en'),env)).status).toBe(421)
    expect(env.BACKEND.fetch).not.toHaveBeenCalled()
    expect((await gateway.fetch(new Request(origin+'/en'),env)).status).toBe(200)
  })
  it('preserves booking bodies, origins, cookies and opaque appointment URLs',async()=>{
    const env=environment()
    const request=new Request(origin+'/api/book',{method:'POST',headers:{Origin:origin,Cookie:'session=fixture','Content-Type':'application/json'},body:JSON.stringify({key:'fixture'})})
    const response=await gateway.fetch(request,env)
    expect(env.BACKEND.fetch).toHaveBeenCalledWith(request)
    expect(await request.json()).toEqual({key:'fixture'})
    expect(request.headers.get('Origin')).toBe(origin)
    expect(request.headers.get('Cookie')).toBe('session=fixture')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')
  })
  it('preserves OAuth redirects and multiple authentication cookies without exposing private responses to caches',async()=>{
    const fetch=vi.fn(async()=>{
      const response=new Response(null,{status:303,headers:{Location:'/hi/portal'}})
      response.headers.append('Set-Cookie','__Host-intimacare=fixture; Path=/; Secure; HttpOnly; SameSite=Lax')
      response.headers.append('Set-Cookie','__Host-intimacare-google=; Max-Age=0; Path=/; Secure; HttpOnly')
      return response
    })
    const response=await gateway.fetch(new Request(origin+'/api/auth/google/callback?state=fixture'),{...environment(),BACKEND:{fetch}})
    expect(response.status).toBe(303)
    expect(response.headers.get('Location')).toBe('/hi/portal')
    expect(response.headers.getSetCookie()).toHaveLength(2)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    const dashboard=await gateway.fetch(new Request(origin+'/en/dashboard'),environment())
    expect(dashboard.headers.get('Cache-Control')).toBe('no-store')
  })
  it('passes through public caching and service worker update headers',async()=>{
    const env=environment()
    const publicPage=await gateway.fetch(new Request(origin+'/en'),env)
    expect(publicPage.headers.get('Cache-Control')).toBe('public, max-age=60')
    env.BACKEND.fetch.mockResolvedValueOnce(new Response('// worker',{headers:{'Cache-Control':'no-cache'}}))
    expect((await gateway.fetch(new Request(origin+'/sw.js'),env)).headers.get('Cache-Control')).toBe('no-cache')
  })
  it('fails safely when the backend throws and does not reflect errors or callback data',async()=>{
    const env=environment()
    env.BACKEND.fetch.mockRejectedValueOnce(new Error('sensitive internal details'))
    const response=await gateway.fetch(new Request(origin+'/api/auth/google/callback?code=sensitive'),env)
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({error:'unavailable'})
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })
  it('allows HTTP only for explicit loopback development',async()=>{
    const env=environment()
    const request=new Request('http://127.0.0.1:8793/en')
    expect((await gateway.fetch(request,{...env,PUBLIC_ORIGIN:'http://127.0.0.1:8793'})).status).toBe(503)
    expect((await gateway.fetch(request,{...env,PUBLIC_ORIGIN:'http://127.0.0.1:8793',LOCAL_DEV:'yes'})).status).toBe(200)
    expect((await gateway.fetch(new Request('http://example.test/en'),{...env,PUBLIC_ORIGIN:'http://example.test',LOCAL_DEV:'yes'})).status).toBe(503)
  })
})
