import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdir,readFile,readdir } from 'node:fs/promises'
import { createHash,createHmac,generateKeyPairSync,pbkdf2Sync,randomBytes } from 'node:crypto'
import { performance } from 'node:perf_hooks'
import { spawnSync } from 'node:child_process'
import { Miniflare,convertV4MiniflareOptions } from 'miniflare'
import { unstable_splitSqlQuery } from 'wrangler'
import { SignJWT } from 'jose'
import { decryptPush } from '../e2e/decrypt-push.mjs'

const origin='https://intimayucare.com'
const random=()=>randomBytes(32).toString('hex')
const cookie=response=>[...new Map(response.headers.getSetCookie().map(value=>{
  const pair=value.split(';')[0]
  return [pair.split('=')[0],pair]
})).values()].join('; ')
function totp(secret){
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits=0,value=0;const bytes=[]
  for(const letter of secret){value=(value<<5)|alphabet.indexOf(letter);bits+=5;if(bits>=8){bits-=8;bytes.push((value>>>bits)&255)}}
  const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
  const digest=createHmac('sha1',Buffer.from(bytes)).update(counter).digest(),at=digest[19]&15
  return ((digest.readUInt32BE(at)&0x7fffffff)%1000000).toString().padStart(6,'0')
}
async function waitFor(predicate){
  for(let i=0;i<200;i++){if(await predicate())return;await new Promise(resolve=>setTimeout(resolve,25))}
  assert.ok(await predicate(),'Timed out waiting for a local push delivery')
}

test('production Pages origin preserves authentication, SSR, booking, PWA and encrypted push', {timeout:90000},async()=>{
  const pages=JSON.parse(await readFile('pages/wrangler.jsonc','utf8'))
  const backendConfig=JSON.parse(await readFile('wrangler.backend.jsonc','utf8'))
  assert.equal(pages.vars.PUBLIC_ORIGIN,origin)
  assert.equal(pages.vars.GATEWAY_ENABLED,'yes')
  assert.equal(pages.env.preview.vars.GATEWAY_ENABLED,'no')
  assert.deepEqual(pages.env.preview.services,[])
  assert.equal(backendConfig.workers_dev,false)
  assert.equal(backendConfig.preview_urls,false)
  assert.deepEqual(backendConfig.routes,[])
  assert.equal(backendConfig.vars.GATEWAY_ONLY,'yes')
  assert.equal(backendConfig.vars.INDEX_PUBLIC,'yes')
  assert.equal(backendConfig.vars.BOOKING_ENABLED,'yes')
  assert.equal(backendConfig.assets.run_worker_first,true)
  assert.deepEqual((await readdir('pages/dist')).sort(),['_routes.json','_worker.js'])
  const blocked=spawnSync(process.execPath,['scripts/approved-pages-build.mjs'],{
    encoding:'utf8',env:{...process.env,CF_PAGES_COMMIT_SHA:'a'.repeat(40),INTIMACARE_APPROVED_SHA:'b'.repeat(40)},
  })
  assert.equal(blocked.status,1)
  assert.match(blocked.stderr,/build blocked/)

  await mkdir('.wrangler/gateway-production-test',{recursive:true})
  await build({entryPoints:['backend/index.tsx'],bundle:true,outfile:'.wrangler/gateway-production-test/backend.mjs',
    format:'esm',platform:'browser',jsx:'automatic',conditions:['workerd','worker','browser'],define:{'process.env.NODE_ENV':'"production"'}})
  const rsa=generateKeyPairSync('rsa',{modulusLength:2048})
  const jwk={...rsa.publicKey.export({format:'jwk'}),kid:'gateway-fixture',alg:'RS256',use:'sig'}
  const vapid=generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'jwk'})
  const vapidPublic=Buffer.concat([Buffer.from([4]),Buffer.from(vapid.x,'base64url'),Buffer.from(vapid.y,'base64url')])
  const receiver=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
  const receiverJwk=receiver.publicKey.export({format:'jwk'})
  const receiverPublic=Buffer.concat([Buffer.from([4]),Buffer.from(receiverJwk.x,'base64url'),Buffer.from(receiverJwk.y,'base64url')])
  const auth=randomBytes(16),messages=[]
  const bootstrap=random(),clientId='gateway-fixture.apps.googleusercontent.com',clientSecret=random()
  let googleContext
  const simulator=new Miniflare(convertV4MiniflareOptions({workers:[{
    name:'gateway',modules:true,scriptPath:'pages/dist/_worker.js',compatibilityDate:'2026-02-01',
    bindings:{PUBLIC_ORIGIN:origin,GATEWAY_ENABLED:'yes'},serviceBindings:{BACKEND:'backend'},
  },{
    name:'backend',modules:true,scriptPath:'.wrangler/gateway-production-test/backend.mjs',compatibilityDate:'2026-02-01',
    d1Databases:{DB:'gateway-isolated-d1'},
    bindings:{PUBLIC_ORIGIN:origin,GATEWAY_ONLY:'yes',BOOKING_ENABLED:'yes',INDEX_PUBLIC:'yes',GOOGLE_VERIFICATION:'gateway-verification-fixture',BOOTSTRAP_KEY:bootstrap,TOTP_KEY:random(),PASSWORD_PEPPER:random(),
      GOOGLE_CLIENT_ID:clientId,GOOGLE_CLIENT_SECRET:clientSecret,TURNSTILE_SECRET:'gateway-test-only',
      VAPID_PUBLIC:vapidPublic.toString('base64url'),VAPID_PRIVATE:vapid.d,VAPID_SUBJECT:'mailto:test@example.test'},
    assets:{directory:'dist',binding:'ASSETS',routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true},assetConfig:{html_handling:'none'}},
    async outboundService(request){
      if(request.url==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return Response.json({success:true,hostname:new URL(origin).hostname})
      if(request.url==='https://www.googleapis.com/oauth2/v3/certs')return Response.json({keys:[jwk]})
      if(request.url==='https://oauth2.googleapis.com/token'){
        const form=new URLSearchParams(await request.text())
        assert.equal(form.get('redirect_uri'),origin+'/api/auth/google/callback')
        assert.equal(form.get('client_id'),clientId)
        assert.equal(form.get('client_secret'),clientSecret)
        assert.equal(createHash('sha256').update(form.get('code_verifier')).digest('base64url'),googleContext.challenge)
        const token=await new SignJWT({nonce:googleContext.nonce,email:'gateway-patient@example.test',email_verified:true,name:'Gateway Fixture Patient'})
          .setProtectedHeader({alg:'RS256',kid:jwk.kid}).setIssuer('https://accounts.google.com').setAudience(clientId)
          .setSubject('gateway-patient').setIssuedAt().setExpirationTime('5 minutes').sign(rsa.privateKey)
        return Response.json({id_token:token})
      }
      if(request.url.startsWith('https://fcm.googleapis.com/fcm/send/')){
        const data=decryptPush(Buffer.from(await request.arrayBuffer()),receiver.privateKey,receiverPublic,auth)
        messages.push({endpoint:request.url,data})
        return new Response(null,{status:201})
      }
      throw Error('Unexpected outbound request in isolated test')
    },
  }]}))
  try{
    const database=await simulator.getD1Database('DB','backend')
    for(const name of (await readdir('migrations')).filter(name=>name.endsWith('.sql')).sort()){
      await database.batch(unstable_splitSqlQuery(await readFile('migrations/'+name,'utf8')).map(sql=>database.prepare(sql)))
    }
    const request=(path,{body,cookies,method,headers={}}={})=>simulator.dispatchFetch(origin+path,{
      method:method??(body?'POST':'GET'),redirect:'manual',headers:{...headers,...(cookies?{Cookie:cookies}:{}),...(body?{Origin:origin,'Content-Type':'application/json'}:{})},
      body:body?JSON.stringify(body):undefined,
    })
    const internal=await simulator.getWorker('backend')
    const bypass=await internal.fetch('https://intimacare-backend.example.workers.dev/api/me',{headers:{'X-Forwarded-Host':new URL(origin).hostname}})
    assert.equal(bypass.status,404,'Unexpected direct-backend response: '+await bypass.text())
    assert.equal((await simulator.dispatchFetch('https://preview.intimacare-clinic.pages.dev/api/me')).status,421)
    for(const path of ['/','/en','/hi/portal','/api/me','/api/auth/google/callback?code=fixture','/sw.js','/manifest.webmanifest','/favicon.ico','/robots.txt','/sitemap.xml','/unknown']){
      const retired=await simulator.dispatchFetch('https://intimacare-clinic.pages.dev'+path);assert.equal(retired.status,410);assert.equal(retired.headers.has('Location'),false);assert.equal(retired.headers.get('Cache-Control'),'no-store');assert.equal(await retired.text(),'Gone')
    }
    assert.equal((await request('/api/doctor/appointments')).status,403)
    for(const lang of ['en','hi']){
      const response=await request('/'+lang)
      const html=await response.text()
      assert.equal(response.status,200)
      assert.match(html,new RegExp('<link rel="canonical" href="'+origin+'/'+lang+'">'))
      assert.match(html,/<script type="application\/ld\+json">/)
      assert.match(html,/<h1/)
      const homeDescription=lang==='en'?'Explore IntimaYucare’s Ayurvedic consultation services for men, women and couples, and request an appointment online.':'पुरुषों, महिलाओं और दंपतियों के लिए IntimaYucare की आयुर्वेदिक परामर्श सेवाएँ जानें और ऑनलाइन अपॉइंटमेंट का अनुरोध करें।'
      assert.ok(html.includes('<meta name="description" content="'+homeDescription+'">'))
      assert.ok(html.includes('<meta property="og:description" content="'+homeDescription+'">'))
      assert.match(html,/<section class="band section" data-nosnippet=""><div class="wrap"><h2>/)
      for(const size of [192,512])assert.ok(html.includes('<link rel="icon" href="/icon-'+size+'.png?v=2" type="image/png" sizes="'+size+'x'+size+'">'))
      const bootstrapData=JSON.parse(html.match(/<script id="bootstrap" type="application\/json">([\s\S]*?)<\/script>/)[1])
      assert.equal(bootstrapData.clinic.notice[lang],lang==='en'?'Demo clinic. Hours are sample data. Use test information only.':'यह डेमो क्लिनिक है। समय उदाहरण के लिए है। केवल परीक्षण की जानकारी दें।','Production must retain its configured notice')
      assert.equal(response.headers.has('X-Robots-Tag'),false)
      assert.ok(!/<meta name="robots" content="noindex/.test(html))
      assert.match(html,/<meta name="google-site-verification" content="gateway-verification-fixture">/)
      assert.match(response.headers.get('Content-Security-Policy'),/default-src 'self'/)
      const dashboard=await request('/'+lang+'/dashboard')
      assert.equal(dashboard.headers.get('location'),'/'+lang+'/doctor-login')
      assert.equal(dashboard.headers.get('Cache-Control'),'no-store')
      assert.match(dashboard.headers.get('X-Robots-Tag'),/noindex/)
    }
    const sitemap=await(await request('/sitemap.xml')).text()
    assert.ok(sitemap.includes(origin+'/en/services'))
    assert.ok(!sitemap.includes('/dashboard')&&!sitemap.includes('/doctor-login'))
    const publicUrls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1])
    assert.equal(publicUrls.length,14)
    for(const target of publicUrls){
      const response=await request(new URL(target).pathname)
      const html=await response.text()
      assert.equal(response.status,200,target)
      assert.equal(response.headers.has('X-Robots-Tag'),false,target)
      assert.ok(!/<meta name="robots" content="noindex/.test(html),target)
      assert.ok(html.includes('name="google-site-verification" content="gateway-verification-fixture"'),target)
    }
    for(const lang of ['en','hi'])for(const route of ['doctor-login','setup','dashboard','portal','login','guest','book']){
      const response=await request('/'+lang+'/'+route)
      assert.match(response.headers.get('X-Robots-Tag'),/noindex/)
      assert.equal(response.headers.get('Cache-Control'),'no-store')
    }
    assert.ok((await(await request('/robots.txt')).text()).includes(origin+'/sitemap.xml'))
    assert.equal((await request('/sw.js')).headers.get('Cache-Control'),'no-cache')
    const manifest=await(await request('/manifest.webmanifest')).json()
    assert.equal(manifest.scope,'/')
    assert.equal(manifest.start_url,'/')
    assert.equal((await request('/icon-192.png')).status,200)
    for(const asset of ['/favicon.svg','/favicon.ico','/icon-192.png?v=2','/icon-512.png?v=2'])assert.equal((await request(asset)).status,200,asset)
    assert.equal(manifest.name,'IntimaYucare')

    const setup={key:bootstrap,name:'Gateway Fixture Doctor',email:'gateway-doctor@example.test',password:'Gateway fixture password 2026!'}
    const secret=(await(await request('/api/setup',{body:setup})).json()).secret
    const enrolled=await request('/api/setup',{body:{...setup,secret,code:totp(secret)}})
    assert.equal(enrolled.status,201)
    const {codes}=await enrolled.json()
    // Rehearse a locally unpeppered imported doctor using synthetic credentials.
    const salt=randomBytes(16)
    const oldHash='imported-unpeppered-v1$100000$'+salt.toString('hex')+'$'+pbkdf2Sync(setup.password,salt,100000,32,'sha256').toString('hex')
    await database.prepare("UPDATE users SET password=? WHERE role='doctor'").bind(oldHash).run()
    assert.equal((await request('/api/login',{body:{identifier:setup.email,password:setup.password,code:'00000x'}})).status,401)
    assert.equal((await database.prepare("SELECT password FROM users WHERE role='doctor'").first()).password,oldHash)
    const login=await request('/api/login',{body:{identifier:setup.email,password:setup.password,code:codes[0]}})
    assert.equal(login.status,200)
    const upgraded=(await database.prepare("SELECT password FROM users WHERE role='doctor'").first()).password
    assert.match(upgraded,/^100000\$[a-f0-9]{32}\$[a-f0-9]{64}$/)
    assert.notEqual(upgraded,oldHash)
    assert.equal((await request('/api/login',{body:{identifier:setup.email,password:setup.password,code:codes[1]}})).status,200)
    assert.ok(login.headers.getSetCookie().some(value=>value.startsWith('__Host-intimacare=')&&/; Secure(?:;|$)/i.test(value)&&/; HttpOnly(?:;|$)/i.test(value)))
    const doctorCookie=cookie(login)
    assert.equal((await request('/en/dashboard',{cookies:doctorCookie})).status,200)
    assert.equal((await request('/api/setup',{body:setup})).status,409)
    // Supply the wrong Origin explicitly without the helper's same-origin default.
    assert.equal((await simulator.dispatchFetch(origin+'/api/push/status',{method:'POST',headers:{Origin:'https://unrelated.example','Content-Type':'application/json',Cookie:doctorCookie},body:'{"endpoint":null}'})).status,403)

    async function googleLogin(lang){
      const start=await request('/api/auth/google/start',{body:{lang}})
      const authorize=new URL((await start.json()).url)
      assert.equal(authorize.searchParams.get('redirect_uri'),origin+'/api/auth/google/callback')
      assert.ok(start.headers.getSetCookie().some(value=>value.startsWith('__Host-intimacare-google=')&&/; Secure(?:;|$)/i.test(value)&&/; HttpOnly(?:;|$)/i.test(value)))
      googleContext={nonce:authorize.searchParams.get('nonce'),challenge:authorize.searchParams.get('code_challenge')}
      const callback=await request('/api/auth/google/callback?'+new URLSearchParams({state:authorize.searchParams.get('state'),code:'gateway-fixture'}),{cookies:cookie(start)})
      assert.equal(callback.status,303)
      assert.equal(callback.headers.get('Location'),'/'+lang+'/portal')
      assert.equal(callback.headers.get('Cache-Control'),'no-store')
      assert.ok(callback.headers.getSetCookie().some(value=>value.startsWith('__Host-intimacare=')))
      return cookie(callback)
    }
    const patientCookie=await googleLogin('hi')
    assert.equal((await request('/api/doctor/appointments',{cookies:patientCookie})).status,403)
    const subscription=device=>({endpoint:'https://fcm.googleapis.com/fcm/send/'+device,lang:device==='doctor'?'en':'hi',keys:{p256dh:receiverPublic.toString('base64url'),auth:auth.toString('base64url')}})
    for(const [device,cookies] of [['doctor',doctorCookie],['patient',patientCookie]]){
      assert.equal((await request('/api/push',{method:'PUT',body:subscription(device),cookies})).status,200)
    }
    const retired=subscription('retired-fixture')
    assert.equal((await request('/api/push',{method:'PUT',body:retired,cookies:doctorCookie})).status,200)
    await database.prepare("UPDATE push_subscriptions SET subscription=json_set(subscription,'$.origin',?) WHERE endpoint=?").bind('https://intimacare-clinic.pages.dev',retired.endpoint).run()
    // Unknown historical origins stay eligible; do not silently strip legitimate devices.
    await database.prepare("UPDATE push_subscriptions SET subscription=json_remove(subscription,'$.origin') WHERE endpoint=?").bind(subscription('patient').endpoint).run()
    const date=new Date(Date.now()+10*86400000)
    while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1)
    const booking=start=>({name:'Gateway Fixture Patient',mobile:'9876500880',email:'',date:date.toISOString().slice(0,10),start,key:random(),proof:random(),consent:true,version:'draft-1',turnstile:'gateway-fixture-turnstile'})
    const guest=booking(600),patient=booking(660)
    assert.equal((await request('/api/book',{body:guest})).status,201)
    assert.equal((await request('/api/book',{body:guest})).status,201)
    assert.equal((await request('/api/book',{body:patient,cookies:patientCookie})).status,201)
    await waitFor(()=>messages.filter(message=>message.data.kind==='new').length===2)
    await waitFor(async()=> (await database.prepare("SELECT COUNT(*) AS count FROM push_deliveries WHERE endpoint=? AND state='failed'").bind(retired.endpoint).first()).count===2)
    assert.equal(messages.length,2)
    assert.ok(messages.every(message=>message.endpoint!==retired.endpoint))

    assert.ok(messages.every(message=>message.data.url.startsWith('/en/dashboard#appointment=')))
    assert.ok(!JSON.stringify(messages).includes(patient.mobile))
    const history=await(await request('/api/history',{cookies:patientCookie})).json()
    const id=history.items[0].id
    assert.equal((await request('/api/doctor/appointments/'+id,{body:{state:'accepted'},cookies:doctorCookie})).status,200)
    await waitFor(()=>messages.some(message=>message.data.kind==='accepted'))
    assert.equal(messages.find(message=>message.data.kind==='accepted').data.lang,'hi')
    const returning=await googleLogin('en')
    assert.equal((await(await request('/api/history',{cookies:returning})).json()).items[0].id,id)
    assert.equal((await database.prepare("SELECT COUNT(*) AS count FROM users WHERE role='doctor'").first()).count,1)
    assert.equal((await database.prepare("SELECT COUNT(*) AS count FROM users WHERE role='patient'").first()).count,1)
    const timings=[]
    for(let i=0;i<25;i++){const began=performance.now();await(await request('/en')).arrayBuffer();if(i>=5)timings.push(performance.now()-began)}
    timings.sort((a,b)=>a-b)
    console.log(JSON.stringify({localGatewaySsr:{samples:timings.length,medianMs:Math.round(timings[10]),p95Ms:Math.round(timings[18])},note:'Local wall time; not production CPU, quota or network measurements.'}))
  }finally{await simulator.dispose()}
})
