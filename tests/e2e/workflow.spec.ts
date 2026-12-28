import { expect,test,request as http } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { totp } from '../../backend/security'
import { initialClinic, options, pair } from '../../shared/clinic'
import { signInGoogle } from './google-fixture'
import { checkContactSettings } from './contact-checks'
import { registerPush, receivedPush, checkDoctorPushUI } from './push-checks'
import { checkDoctorProfiles } from './doctor-profile-checks'
import { serviceCategories } from '../../shared/service-categories'
import { tr } from '../../frontend/src/words'
import { checkServiceAdding } from './service-add-checks'
import { checkRetention } from './retention-checks'

const origin='http://127.0.0.1:8792'
const random=()=>randomBytes(32).toString('hex')
const password='Test password 79931!'
const d=()=>new Date(Date.now()+6*86400_000)
function booking(name:string,mobile:string){
  const date=d()
  while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1)
  return {name,mobile,date:date.toISOString().slice(0,10),start:600,email:'',key:random(),proof:random(),consent:true,version:'draft-1'}
}
test('doctor and patient workflow with authorization and atomic conflict checks',async({browser})=>{
  const guest=await http.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}})
  const doctor=await http.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}})
  const patient=await http.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}})
  const other=await http.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}})
  try{
    const setup={key:process.env.INTIMAYUCARE_TEST_SETUP!,name:'Demo doctor',email:'doctor@example.test',password}
    const setupPage=await guest.get('/en/setup',{maxRedirects:0})
    expect(setupPage.status()).toBe(200)
    expect(setupPage.headers()['x-robots-tag']).toBe('noindex, nofollow')
    const enrollment=await doctor.post('/api/setup',{data:setup})
    expect(enrollment.status()).toBe(200)
    const {secret}=await enrollment.json()
    const counter=Math.floor(Date.now()/30_000)
    const create=await doctor.post('/api/setup',{data:{...setup,secret,code:await totp(secret,counter)}})
    expect(create.status()).toBe(201)
    const {codes}=await create.json()
    for(const lang of ['en','hi']){
      for(const route of ['setup','dashboard']){
        const response=await guest.get('/'+lang+'/'+route,{maxRedirects:0})
        expect(response.status()).toBe(302)
        expect(response.headers().location).toBe('/'+lang+'/doctor-login')
        expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow')
        expect(response.headers()['cache-control']).toBe('no-store')
      }
    }
    expect((await doctor.post('/api/setup',{data:setup})).status()).toBe(409)
    expect((await doctor.post('/api/setup',{data:{...setup,secret,code:await totp(secret,counter)}})).status()).toBe(409)
    const login={identifier:setup.email,password}
    expect((await doctor.post('/api/login',{data:login})).status()).toBe(401)
    expect((await doctor.post('/api/login',{data:{...login,code:await totp(secret,counter)}})).status()).toBe(401)
    expect((await doctor.post('/api/login',{data:{...login,code:await totp(secret,counter+1)}})).ok()).toBeTruthy()
    const stickyContext=await browser.newContext({storageState:await doctor.storageState()})
    const stickyPage=await stickyContext.newPage()
    for(const lang of ['en','hi'])for(const [width,height] of [[1024,600],[1440,900],[1920,540]]){
      await stickyPage.setViewportSize({width,height})
      await stickyPage.goto('/'+lang+'/dashboard')
      await expect(stickyPage.locator('.dash-nav')).toBeVisible()
      await stickyPage.evaluate(()=>window.scrollTo(0,250))
      const header=(await stickyPage.locator('.site-header').boundingBox())!
      const sidebar=(await stickyPage.locator('.dash>aside').boundingBox())!
      expect(Math.abs(header.y)).toBeLessThan(1)
      expect(sidebar.y).toBeGreaterThanOrEqual(header.height)
      expect(sidebar.y+sidebar.height).toBeLessThanOrEqual(height)
      expect(await stickyPage.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await stickyContext.close()
    expect((await guest.get('/api/doctor/appointments')).status()).toBe(403)
    expect((await guest.get('/en/dashboard',{maxRedirects:0})).headers()['x-robots-tag']).toContain('noindex')
    expect((await guest.post('/api/book',{data:booking('Blocked Test','9876500001'),headers:{Origin:'https://unrelated.example'}})).status()).toBe(403)
    const p={name:'Demo Patient',mobile:'9876500002',email:'patient@example.test',sub:'workflow-patient'}
    const otherGoogle={name:'Second Patient',email:'other@example.test',sub:'workflow-other'}
    expect((await signInGoogle(patient,p)).headers().location).toBe('/en/portal')
    expect((await patient.get('/api/doctor/appointments')).status()).toBe(403)
    expect((await patient.get('/hi/dashboard',{maxRedirects:0})).headers().location).toBe('/hi/portal')
    expect((await doctor.get('/hi/dashboard',{maxRedirects:0})).status()).toBe(200)
    expect((await signInGoogle(other,otherGoogle)).headers().location).toBe('/en/portal')
    expect((await registerPush(guest,'unauthorized')).status()).toBe(403)
    expect((await doctor.post('/api/doctor/push/test',{data:{endpoint:'https://example.test/push'}})).status()).toBe(400)
    expect((await patient.post('/api/doctor/push/test',{data:{}})).status()).toBe(403)
    for(const [device,lang] of [['doctor-en','en'],['doctor-hi','hi'],['expired','en'],['failed','en']]){
      expect((await registerPush(doctor,device,lang)).ok()).toBeTruthy()
    }
    expect((await registerPush(patient,'patient-device')).ok()).toBeTruthy()
    expect((await registerPush(patient,'doctor-en')).status()).toBe(409)
    const first=booking('=Test Guest','9876500001'), second=booking(p.name,p.mobile)
    expect((await guest.post('/api/book',{data:first})).status()).toBe(201)
    expect((await guest.post('/api/book',{data:first})).status()).toBe(201)
    expect((await patient.post('/api/book',{data:second})).status()).toBe(201)
    await expect.poll(async()=>(await receivedPush()).filter(message=>message.data.kind==='new'&&/\/doctor-(en|hi)$/.test(message.endpoint)).length).toBe(4)
    const alerts=(await receivedPush()).filter(message=>message.data.kind==='new')
    expect(new Set(alerts.map(message=>message.endpoint+message.data.event)).size).toBe(alerts.length)
    expect(JSON.stringify(alerts)).not.toContain(first.mobile)
    expect(JSON.stringify(alerts)).not.toContain(first.name)
    expect(alerts.filter(message=>message.endpoint.endsWith('/doctor-en'))).toHaveLength(2)
    expect(alerts.filter(message=>message.endpoint.endsWith('/doctor-hi'))).toHaveLength(2)
    expect((await (await doctor.post('/api/push/status',{data:{endpoint:'https://fcm.googleapis.com/fcm/send/expired'}})).json()).subscribed).toBe(false)
    const past=await guest.post('/api/book',{data:{...booking('Past Guest','9876500004'),date:'2020-01-01'}})
    expect(past.status()).toBe(409)
    const list=(await (await doctor.get('/api/doctor/appointments?from='+first.date+'&to='+first.date)).json()).items
    const owned=list.find((a:{name:string})=>a.name===p.name)
    const anonymous=list.find((a:{name:string})=>a.name===first.name)
    expect(list).toHaveLength(2)
    expect((await other.post('/api/history/'+owned.id+'/cancel',{data:{}})).status()).toBe(404)
    expect((await guest.post('/api/guest',{data:{proof:anonymous.id}})).status()).toBe(404)
    expect((await guest.post('/api/guest',{data:{proof:first.proof}})).ok()).toBeTruthy()
    const approvals=await Promise.all([owned,anonymous].map(item=>doctor.post('/api/doctor/appointments/'+item.id,{data:{state:'accepted'}})))
    expect(approvals.map(r=>r.status()).sort()).toEqual([200,409])
    const losing=approvals[0].ok()?anonymous:owned
    expect((await doctor.post('/api/doctor/appointments/'+losing.id,{data:{state:'declined'}})).ok()).toBeTruthy()
    await expect.poll(async()=>(await receivedPush()).filter(message=>['accepted','declined'].includes(message.data.kind)).length).toBe(1)
    const history=await (await patient.get('/api/history')).json()
    expect(history.items).toHaveLength(1)
    expect((await registerPush(other,'patient-other','hi')).ok()).toBeTruthy()
    const additional={...booking('Second Patient','9876500008'),start:720}
    expect((await other.post('/api/book',{data:additional})).status()).toBe(201)
    const otherRequest=(await (await other.get('/api/history')).json()).items[0]
    const opposite=history.items[0].state==='accepted'?'declined':'accepted'
    expect((await doctor.post('/api/doctor/appointments/'+otherRequest.id,{data:{state:opposite}})).ok()).toBeTruthy()
    await expect.poll(async()=>new Set((await receivedPush()).filter(message=>['accepted','declined'].includes(message.data.kind)).map(message=>message.data.kind)).size).toBe(2)
    const uiBooking={...booking('UI Acceptance Fixture','9876500009'),start:750}
    expect((await other.post('/api/book',{data:uiBooking})).status()).toBe(201)
    const uiRequest=(await (await other.get('/api/history')).json()).items.find((item:{name:string})=>item.name===uiBooking.name)
    const uiContext=await browser.newContext({storageState:await doctor.storageState()})
    try{
      const page=await uiContext.newPage()
      await page.goto('/en/dashboard#appointment='+uiRequest.id)
      const card=page.locator('.appointment').filter({hasText:uiBooking.name})
      await card.getByRole('button',{name:'Accept',exact:true}).click()
      await expect(card.locator('.badge')).toHaveText('Accepted')
      expect((await (await doctor.get('/api/doctor/appointments/'+uiRequest.id)).json()).item.state).toBe('accepted')
      await expect.poll(async()=>(await receivedPush()).filter(message=>message.data.kind==='accepted'&&message.data.event.includes(uiRequest.id)).length).toBe(1)
    }finally{await uiContext.close()}
    const csv=await doctor.get('/api/doctor/export')
    expect(await csv.text()).toContain('"\'=Test Guest"')
    const walk={...booking('Walk-in demo','9876500004'),start:660}
    expect((await doctor.post('/api/doctor/walk-in',{data:walk})).status()).toBe(201)
    const content=await (await doctor.get('/api/doctor/content')).json()
    const update={...content,hero:pair('<script>draft</script>','परीक्षण'),holidays:[{date:first.date,label:pair('Test leave','परीक्षण छुट्टी')}]}
    expect((await doctor.put('/api/doctor/content',{data:update})).ok()).toBeTruthy()
    const home=await (await guest.get('/en')).text()
    expect(home).toContain('&lt;script&gt;draft&lt;/script&gt;')
    expect(home).not.toContain('<script>draft</script>')
    expect((await patient.post('/api/book',{data:{...booking(p.name,p.mobile),start:options(initialClinic,first.date)[2]}})).status()).toBe(409)
    expect((await doctor.put('/api/doctor/content',{data:content})).ok()).toBeTruthy()
    if(approvals[0].ok())expect((await patient.post('/api/history/'+owned.id+'/cancel',{data:{}})).ok()).toBeTruthy()
    else expect((await guest.post('/api/guest/cancel',{data:{proof:first.proof}})).ok()).toBeTruthy()
    const oldSession=await guest.get('/api/me',{headers:{Cookie:'intimacare_local='+'a'.repeat(64)}})
    expect((await oldSession.json()).viewer).toBeNull()
    expect((await patient.post('/api/logout',{data:{}})).ok()).toBeTruthy()
    expect((await patient.get('/api/history')).status()).toBe(403)
    expect((await patient.post('/api/login',{data:{identifier:p.email,password}})).status()).toBe(401)
    expect((await patient.post('/api/register',{data:{}})).status()).toBe(404)
    expect((await patient.post('/api/reset',{data:{}})).status()).toBe(404)
    expect((await signInGoogle(patient,{...p,email:'changed-patient@example.test'})).headers().location).toBe('/en/portal')
    expect((await (await patient.get('/api/history')).json()).items[0].id).toBe(owned.id)

    const legacy={name:'Legacy Google Patient',sub:'unknown-legacy-subject',email:'legacy@example.test'}
    expect((await signInGoogle(guest,legacy)).headers().location).toBe('/en/login?google=googleFailed')
    expect((await guest.get('/api/history')).status()).toBe(403)
    expect((await guest.post('/api/auth/google/start',{data:{lang:'en',linkCode:random()}})).status()).toBe(400)
    expect((await doctor.post('/api/doctor/google-link',{data:{identifier:legacy.email,verified:true}})).status()).toBe(404)
    const linked={name:'Existing Linked Patient',sub:'legacy-linked',email:'linked@example.test'}
    expect((await other.post('/api/logout',{data:{}})).ok()).toBeTruthy()
    expect((await signInGoogle(other,linked,{lang:'hi'})).headers().location).toBe('/hi/portal')
    expect((await (await other.get('/api/history')).json()).items.map((item:{id:string})=>item.id)).toEqual(['legacy-phone-appointment'])
    expect((await doctor.post('/api/logout',{data:{}})).ok()).toBeTruthy()
    expect((await doctor.get('/api/doctor/audit')).status()).toBe(403)
    expect((await doctor.post('/api/login',{data:{...login,code:codes[0]}})).ok()).toBeTruthy()
    expect((await doctor.post('/api/login',{data:{...login,code:codes[0]}})).status()).toBe(401)
    const browserContext=await browser.newContext({storageState:await doctor.storageState(),viewport:{width:1366,height:768}})
    try {
      const page=await browserContext.newPage()
      await page.goto(origin+'/en/dashboard')
      await page.getByRole('button',{name:'Calendar',exact:true}).click()
      await expect(page.getByRole('button',{name:'Month',exact:true})).toBeVisible()
      await page.getByRole('button',{name:'Week',exact:true}).click()
      await expect(page.locator('.fc-timeGridWeek-view')).toBeVisible()
      await page.getByRole('button',{name:'Day',exact:true}).click()
      await expect(page.locator('.fc-timeGridDay-view')).toBeVisible()
      await page.getByRole('button',{name:'Appointments',exact:true}).click()
      await expect(page.getByRole('link',{name:'Export filtered CSV'})).toBeVisible()
      await expect(page.getByText('Walk-in demo',{exact:true})).toBeVisible()
      await mkdir('screenshots',{recursive:true})
      await page.screenshot({path:'screenshots/doctor-desktop.png'})
      await page.setViewportSize({width:390,height:844})
      await page.mouse.move(0,0)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
      await page.screenshot({path:'screenshots/doctor-mobile.png'})
      await test.step('Configure doctor notification permission and subscriptions',()=>checkDoctorPushUI(page,doctor,origin))
      await test.step('Open a notification appointment through password and TOTP',async()=>{
        const target='/en/dashboard#appointment='+anonymous.id
        const loggedOut=await browser.newContext()
        try{
          const loginPage=await loggedOut.newPage()
          await loginPage.goto(origin+target)
          await expect(loginPage).toHaveURL(origin+'/en/doctor-login#appointment='+anonymous.id)
          await loginPage.getByLabel('Email or mobile number').fill(setup.email)
          await loginPage.locator('input[name=password]').fill(password)
          await loginPage.getByRole('button',{name:'Doctor sign in',exact:true}).click()
          await loginPage.getByLabel('Authenticator or recovery code').fill(codes[1])
          await loginPage.getByRole('button',{name:'Doctor sign in',exact:true}).click()
          await expect(loginPage).toHaveURL(origin+target)
          await expect(loginPage.locator('.appointment')).toHaveCount(1)
          await expect(loginPage.getByText(first.name,{exact:true})).toBeVisible()
        }finally{await loggedOut.close()}
      })
      await page.goto(origin+'/en/dashboard')
      await page.getByRole('button',{name:'Appointments',exact:true}).click()
      await test.step('Publish and verify both contact numbers',()=>checkContactSettings(page,doctor,guest,origin))
      await test.step('Edit and publish both public doctor profiles',()=>checkDoctorProfiles(page,doctor,origin))
      await test.step('Edit a seeded service in Website content',async()=>{
        await page.goto(origin+'/en/dashboard')
        await page.getByRole('button',{name:'Website content',exact:true}).click()
        const editor=page.getByRole('group',{name:'Services',exact:true})
        for(const category of serviceCategories){
          const group=editor.getByRole('group',{name:tr('en',category),exact:true})
          for(const lang of ['en','hi'] as const){
            await group.getByLabel('Short description · '+(lang==='en'?'English':'हिन्दी'),{exact:true}).first().fill(lang==='en'?'Reviewed '+category+' consultation.':'समीक्षित '+category+' परामर्श।')
          }
        }
        await page.getByRole('button',{name:'Save changes',exact:true}).click()
        await expect(page.getByRole('status')).toHaveText('Saved')
        const saved=await (await doctor.get('/api/doctor/content')).json()
        for(const category of serviceCategories)for(const lang of ['en','hi'] as const){
          const replacement=lang==='en'?'Reviewed '+category+' consultation.':'समीक्षित '+category+' परामर्श।'
          expect(saved.services.find((s:{category:string})=>s.category===category).short[lang]).toBe(replacement)
          for(const route of ['','/services']){
            await page.goto(origin+'/'+lang+route)
            await page.getByRole('tab',{name:tr(lang,category),exact:true}).click()
            await expect(page.locator('.service-card').first()).toContainText(replacement)
          }
        }
        expect((await doctor.put('/api/doctor/content',{data:content})).ok()).toBeTruthy()
      })
      await test.step('Add validated services in every category and editor language',()=>checkServiceAdding(page,doctor,content))
      await test.step('Explicit completion, retention holds and non-destructive bilingual reports',()=>checkRetention(page,doctor,patient,guest))
    } finally {await browserContext.close()}
    const sitemap=await (await guest.get('/sitemap.xml')).text()
    expect(sitemap).toContain('/hi/services')
    expect(sitemap).not.toContain('/dashboard')
    expect(sitemap).not.toContain(first.mobile)
  } finally {
    await Promise.all([guest,doctor,patient,other].map(context=>context.dispose()))
  }
})
