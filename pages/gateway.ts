export type GatewayEnv={
  BACKEND?:Pick<Fetcher,'fetch'>
  PUBLIC_ORIGIN?:string
  GATEWAY_ENABLED?:string
  LOCAL_DEV?:string
}

const retiredHostname='intimacare-clinic.pages.dev'
const privatePath=/^\/api(?:\/|$)|^\/(?:en|hi)\/(?:book|login|doctor-login|portal|dashboard|guest|setup)(?:\/|$)/
function unavailable(request:Request,status=503){
  const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}
  return new URL(request.url).pathname.startsWith('/api/')?
    Response.json({error:'unavailable'},{status,headers}):
    new Response('IntimaYucare is temporarily unavailable. / IntimaYucare अभी उपलब्ध नहीं है।',{status,headers})
}

export default {
  async fetch(request:Request,env:GatewayEnv):Promise<Response>{
    // This exact platform hostname is permanently retired, even if the backend is unavailable.
    if(new URL(request.url).hostname===retiredHostname){
      return new Response(request.method==='HEAD'?null:'Gone',{status:410,headers:{
        'Content-Type':'text/plain; charset=UTF-8','Cache-Control':'no-store',
        'X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',
      }})
    }
    // A new project and preview deployments stay closed until explicitly enabled.
    if(env.GATEWAY_ENABLED!=='yes'||!env.PUBLIC_ORIGIN||!env.BACKEND)return unavailable(request)
    let origin:URL
    try{origin=new URL(env.PUBLIC_ORIGIN)}catch{return unavailable(request)}
    const local=env.LOCAL_DEV==='yes'&&['localhost','127.0.0.1'].includes(origin.hostname)
    if(origin.origin!==env.PUBLIC_ORIGIN||origin.username||origin.password||(!local&&origin.protocol!=='https:'))return unavailable(request)
    // Never redirect preview URLs or OAuth callback queries onto production.
    if(new URL(request.url).origin!==origin.origin)return unavailable(request,421)
    try{
      // Service bindings keep the original URL, cookies, method, body and Origin.
      // No public backend URL, CORS, session forwarding headers or shared token.
      const upstream=await env.BACKEND.fetch(request)
      const response=new Response(upstream.body,upstream)
      const path=new URL(request.url).pathname
      if(path==='/sw.js')response.headers.set('Cache-Control','no-cache')
      if(privatePath.test(path)||upstream.status>=500){
        response.headers.set('Cache-Control','no-store')
        response.headers.set('X-Robots-Tag','noindex, nofollow')
      }
      return response
    }catch{return unavailable(request)}
  },
}
