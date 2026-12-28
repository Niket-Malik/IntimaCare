import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash, generateKeyPairSync, randomBytes } from 'node:crypto'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { decryptPush } from './decrypt-push.mjs'
import { SignJWT, jwtVerify } from 'jose'
import { unstable_splitSqlQuery } from 'wrangler'

const origin='http://127.0.0.1:8792'
const issuer='https://accounts.google.com'
const clientId='intimayucare-playwright.apps.googleusercontent.com'
const clientSecret='playwright-fake-oauth-secret'
const key=process.env.INTIMAYUCARE_TEST_SETUP
const pair=generateKeyPairSync('rsa',{modulusLength:2048})
const otherKey=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey
const jwk={...pair.publicKey.export({format:'jwk'}),kid:'playwright',alg:'RS256',use:'sig'}
const pushKey=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const pushJwk=pushKey.privateKey.export({format:'jwk'})
const vapidPublic=Buffer.concat([Buffer.from([4]),Buffer.from(pushJwk.x,'base64url'),Buffer.from(pushJwk.y,'base64url')])
const receiver=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const receiverJwk=receiver.publicKey.export({format:'jwk'})
const receiverPublic=Buffer.concat([Buffer.from([4]),Buffer.from(receiverJwk.x,'base64url'),Buffer.from(receiverJwk.y,'base64url')])
const receiverAuth=randomBytes(16)
const messages=[]
let saveMessages=Promise.resolve()
const fixturePath='.wrangler/push-fixture.json'
const pushResults='.wrangler/push-results.json'
await mkdir('.wrangler',{recursive:true})
await writeFile(fixturePath,JSON.stringify({keys:{p256dh:receiverPublic.toString('base64url'),auth:receiverAuth.toString('base64url')}}))
await writeFile(pushResults,'[]')
const outdir='.wrangler/e2e-worker'
await mkdir(outdir,{recursive:true})
await build({
  entryPoints:['backend/index.tsx'],bundle:true,outfile:outdir+'/index.mjs',
  format:'esm',platform:'browser',jsx:'automatic',conditions:['workerd','worker','browser'],
  loader:{'.css':'empty','.png':'dataurl'},define:{'process.env.NODE_ENV':'"production"'},
})
await build({entryPoints:['pages/gateway.ts'],bundle:true,outfile:outdir+'/gateway.mjs',format:'esm',platform:'browser'})
const simulator=new Miniflare(convertV4MiniflareOptions({
  host:'127.0.0.1',port:8792,workers:[{
    name:'gateway',modules:true,scriptPath:outdir+'/gateway.mjs',
    bindings:{PUBLIC_ORIGIN:origin,GATEWAY_ENABLED:'yes',LOCAL_DEV:'yes'},
    serviceBindings:{BACKEND:'backend'},
  },{
  name:'backend',modules:true,scriptPath:outdir+'/index.mjs',
  compatibilityDate:'2026-02-01',d1Databases:{DB:'intimayucare-e2e'},
  bindings:{LOCAL_DEV:'yes',BOOTSTRAP_KEY:key,GOOGLE_CLIENT_ID:clientId,GOOGLE_CLIENT_SECRET:clientSecret,VAPID_PUBLIC:vapidPublic.toString('base64url'),VAPID_PRIVATE:pushJwk.d,VAPID_SUBJECT:'mailto:test@example.test'},
  assets:{directory:'dist',binding:'ASSETS',routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true},assetConfig:{html_handling:'none'}},
  async outboundService(request){
    if(request.url.startsWith('https://fcm.googleapis.com/fcm/send/')){
      const header=request.headers.get('authorization')
      const token=header.match(/t=([^, ]+)/)?.[1]
      await jwtVerify(token,pushKey.publicKey,{audience:'https://fcm.googleapis.com',algorithms:['ES256']})
      const body=Buffer.from(await request.arrayBuffer())
      const data=decryptPush(body,receiver.privateKey,receiverPublic,receiverAuth)
      messages.push({endpoint:request.url,data})
      const snapshot=JSON.stringify(messages)
      saveMessages=saveMessages.then(()=>writeFile(pushResults,snapshot))
      await saveMessages
      return new Response(null,{status:request.url.endsWith('/expired')?410:request.url.endsWith('/failed')?503:201})
    }
    if(request.url==='https://www.googleapis.com/oauth2/v3/certs'){
      return Response.json({keys:[jwk]})
    }
    if(request.url!=='https://oauth2.googleapis.com/token'||request.method!=='POST')return new Response('Unexpected outbound request',{status:403})
    const form=new URLSearchParams(await request.text())
    const auth=JSON.parse(Buffer.from(form.get('code'),'base64url').toString())
    const challenge=createHash('sha256').update(form.get('code_verifier')??'').digest('base64url')
    if(form.get('grant_type')!=='authorization_code'||challenge!==auth.challenge||form.get('client_id')!==clientId||
      form.get('client_secret')!==clientSecret||form.get('redirect_uri')!==origin+'/api/auth/google/callback'){
      return Response.json({error:'invalid_grant'},{status:400})
    }
    const now=Math.floor(Date.now()/1000),variant=auth.variant
    const signed=await new SignJWT({nonce:variant==='wrongNonce'?'wrong':auth.nonce,email:auth.email, name:auth.name,email_verified:variant!=='unverified'})
      .setProtectedHeader({alg:'RS256',kid:jwk.kid})
      .setIssuer(variant==='wrongIssuer'?'https://wrong.example':issuer)
      .setAudience(variant==='wrongAudience'?'other-client':clientId)
      .setSubject(auth.sub)
      .setIssuedAt(variant==='expired'?now-650:now)
      .setExpirationTime(variant==='expired'?now-60:now+300)
      .sign(variant==='wrongSignature'?otherKey:pair.privateKey)
    return Response.json({id_token:signed})
  },
  }],
}))

try{
  const database=await simulator.getD1Database('DB','backend')
  async function apply(file){
    const sql=await readFile('migrations/'+file,'utf8')
    await database.batch(unstable_splitSqlQuery(sql).map(statement=>database.prepare(statement)))
  }
  await apply('0001_initial.sql')
  await database.batch([
    database.prepare("INSERT INTO users(id,role,name,email,mobile,password,created_at) VALUES('legacy-patient','patient','Legacy Patient','legacy@example.test','9876500011','retired-password',1)"),
    database.prepare("INSERT INTO users(id,role,name,mobile,password,created_at) VALUES('legacy-phone','patient','Phone Patient','9876500012','retired-password',1)"),
    database.prepare("INSERT INTO appointments VALUES('legacy-appointment','legacy-patient',NULL,'legacy-key','legacy-digest','Legacy Patient','9876500011',NULL,'2000-01-01',600,630,'accepted','','draft-1',1,1)"),
    database.prepare("INSERT INTO appointments VALUES('legacy-phone-appointment','legacy-phone',NULL,'legacy-phone-key','legacy-phone-digest','Phone Patient','9876500012',NULL,'2000-01-02',600,630,'accepted','','draft-1',1,1)"),
    database.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(createHash('sha256').update('a'.repeat(64)).digest('hex'),'legacy-patient',Date.now()+600_000),
  ])
  await apply('0002_google_patient_auth.sql')
  await database.prepare('INSERT INTO content VALUES(1,?,1)').bind(JSON.stringify({
    duration:30,
    doctor:{en:'Existing clinic profile',hi:'मौजूदा क्लिनिक परिचय'},
    qualifications:{en:'Existing qualifications',hi:'मौजूदा योग्यता'},
    biography:{en:'Existing profile biography',hi:'मौजूदा जीवन परिचय'},
    services:['Ayurvedic Consultation','Lifestyle & Wellness','Follow-up Consultation'].map(en=>({title:{en}})),
  })).run()
  await apply('0003_replace_service_catalog.sql')
  const expires=Date.now()+600_000
  await database.batch([
    database.prepare("UPDATE users SET google_sub='legacy-linked' WHERE id='legacy-phone'"),
    database.prepare('INSERT INTO google_link_codes(hash,user_id,expires) VALUES(?,?,?)').bind('old-code','legacy-patient',expires),
    database.prepare('INSERT INTO google_attempts VALUES(?,?,?,?,?,?,?)').bind('link-state','browser','verifier','nonce','en','old-code',expires),
    database.prepare('INSERT INTO google_attempts VALUES(?,?,?,?,?,?,?)').bind('login-state','browser','verifier','nonce','en',null,expires),
  ])
  await apply('0004_retire_patient_account_linking.sql')
  await apply('0005_push_delivery.sql')
  const beforeHelp=await database.prepare('SELECT data FROM content WHERE id=1').first()
  const legacyHelp={title:{en:'Help',hi:'मदद'},detail:{
    en:'Use the English and हिन्दी links at the top. Use Help for the tour, voice instructions and display options.',
    hi:'ऊपर English और हिन्दी लिंक इस्तेमाल करें। गाइड, आवाज़ और स्क्रीन सेटिंग के लिए मदद खोलें।',
  }}
  const customFaq={title:{en:'Custom FAQ',hi:'कस्टम सवाल'},detail:{en:'Keep this clinic text.',hi:'क्लिनिक का यह पाठ रखें।'}}
  await database.prepare("UPDATE content SET data=json_set(data,'$.faq',json(?)) WHERE id=1").bind(JSON.stringify([legacyHelp,customFaq])).run()
  await apply('0006_update_help_faq.sql')
  await apply('0007_appointment_retention.sql')
  const updatedHelp=JSON.parse((await database.prepare('SELECT data FROM content WHERE id=1').first()).data)
  if(updatedHelp.faq[0].detail.en!=='Use the English and हिन्दी links at the top. Use Help for the guided tour and display options.'||
    updatedHelp.faq[0].detail.hi!=='ऊपर English और हिन्दी लिंक इस्तेमाल करें। वेबसाइट गाइड और स्क्रीन सेटिंग के लिए मदद खोलें।'||
    JSON.stringify(updatedHelp.faq[1])!==JSON.stringify(customFaq)||updatedHelp.duration!==30)throw new Error('Help FAQ migration must preserve custom content and clinic settings.')
  await database.prepare('UPDATE content SET data=? WHERE id=1').bind(beforeHelp.data).run()
  const attempts=await database.prepare('SELECT state_hash FROM google_attempts').all()
  if(attempts.results.length!==1||attempts.results[0].state_hash!=='login-state')throw new Error('The migration must discard linking attempts and retain normal logins.')
  const migrated=JSON.parse((await database.prepare('SELECT data FROM content WHERE id=1').first()).data)
  if(migrated.duration!==30||migrated.services.length!==4)throw new Error('Service migration did not preserve clinic settings and replace the demo catalog.')
  console.log('IntimaYucare OAuth test Worker is ready.')
}catch(error){
  await simulator.dispose()
  throw error
}


