import {expect,test,type Page} from '@playwright/test'
import type {Lang} from '../../shared/clinic'
import {tr} from '../../frontend/src/words'
import {signInGoogle} from './google-fixture'
import {pushFixture} from './push-checks'

const origin='http://127.0.0.1:8792'
async function submit(page:Page,lang:Lang){
  await page.goto('/'+lang+'/book')
  await page.locator('#booking-name').fill('Confirmation Patient')
  await page.locator('#booking-mobile').fill('9876500831')
  await page.getByRole('button',{name:tr(lang,'next'),exact:true}).click()
  const date=new Date(Date.now()+10*86400_000)
  while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1)
  await page.locator('#booking-date').fill(date.toISOString().slice(0,10))
  await page.locator('#booking-time').selectOption('600')
  await page.getByRole('button',{name:tr(lang,'next'),exact:true}).click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button',{name:tr(lang,'submit'),exact:true}).click()
  await expect(page.getByRole('heading',{name:tr(lang,'received')})).toBeVisible()
}
async function device(page:Page,permission:NotificationPermission,endpoint:string|null){
  await page.addInitScript(({permission,endpoint})=>{
    localStorage.setItem('intimacare-tour','skipped')
    let prompts=0,subscriptions=0
    Object.defineProperty(Notification,'permission',{get:()=>permission})
    Notification.requestPermission=async()=>{prompts++;throw new Error('Unexpected permission prompt')}
    PushManager.prototype.getSubscription=async()=>endpoint?{endpoint} as PushSubscription:null
    PushManager.prototype.subscribe=async()=>{subscriptions++;throw new Error('Unexpected subscription')}
    Object.assign(window,{confirmationPushCalls:()=>({prompts,subscriptions})})
  },{permission,endpoint})
}
async function noPrompt(page:Page){
  expect(await page.evaluate(()=>(window as unknown as {confirmationPushCalls:()=>object}).confirmationPushCalls())).toEqual({prompts:0,subscriptions:0})
}
for(const [li,lang] of (['en','hi'] as const).entries())for(const [wi,width] of [360,1366].entries()){
  for(const enabled of [false,true])test('signed-in confirmation '+lang+' '+width+' notifications '+enabled,async({page})=>{
    await page.context().setExtraHTTPHeaders({Origin:origin,'CF-Connecting-IP':'192.0.2.'+(80+li*8+wi*2+Number(enabled))})
    await page.setViewportSize({width,height:844})
    const identity=crypto.randomUUID(),endpoint='https://fcm.googleapis.com/fcm/send/'+identity
    await signInGoogle(page.request,{sub:identity,email:identity+'@example.test',name:'Confirmation Patient'},{lang})
    if(enabled)expect((await page.request.put('/api/push',{data:{endpoint,...await pushFixture(),lang}})).ok()).toBe(true)
    await device(page,enabled?'granted':'default',enabled?endpoint:null)
    let writes=0
    page.on('request',r=>{if(r.url().endsWith('/api/push')&&r.method()==='PUT')writes++})
    await submit(page,lang)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const card=page.locator('.form-card')
    await expect(card).toContainText(tr(lang,'patientPendingNote'))
    await expect(card).not.toContainText(/private link|निजी लिंक/i)
    const history=card.getByRole('link',{name:tr(lang,'history'),exact:true})
    await expect(history).toHaveAttribute('href','/'+lang+'/portal#history')
    const cta=card.getByRole('link',{name:tr(lang,'bookingEnableNotifications'),exact:true})
    if(enabled){
      await expect(card.getByRole('status')).toHaveText(tr(lang,'bookingNotificationsEnabled'))
      await expect(cta).toHaveCount(0)
    }else{
      await expect(cta).toHaveAttribute('href','/'+lang+'/portal#notifications')
      await cta.click()
      await expect(page).toHaveURL('/'+lang+'/portal#notifications')
      await expect(page.locator('#notifications')).toBeFocused()
      await expect(page.getByRole('button',{name:tr(lang,'pushEnable'),exact:true})).toBeEnabled()
      await page.goto('/'+lang+'/portal#history')
    }
    if(enabled)await history.click()
    await expect(page).toHaveURL('/'+lang+'/portal#history')
    await expect(page.locator('#history')).toBeFocused()
    await expect(page.locator('.appointment').first()).toContainText('Confirmation Patient')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(writes).toBe(0)
    await noPrompt(page)
  })
  test('guest private-link confirmation unchanged '+lang+' '+width,async({page})=>{
    await page.context().setExtraHTTPHeaders({Origin:origin,'CF-Connecting-IP':'192.0.2.'+(120+li*4+wi)})
    await page.setViewportSize({width,height:844})
    await device(page,'default',null)
    let statusReads=0
    page.on('request',r=>{if(r.url().endsWith('/api/push/status'))statusReads++})
    await submit(page,lang)
    const card=page.locator('.form-card')
    await expect(card).toContainText(tr(lang,'pendingNote'))
    await expect(card.getByLabel(tr(lang,'guestLink'))).toBeVisible()
    await expect(card.getByRole('link',{name:tr(lang,'history'),exact:true})).toHaveCount(0)
    await expect(card.getByRole('link',{name:tr(lang,'bookingEnableNotifications'),exact:true})).toHaveCount(0)
    const link=card.getByRole('link',{name:tr(lang,'openLink'),exact:true})
    const target=new URL((await link.getAttribute('href'))!)
    expect(target.pathname).toBe('/'+lang+'/guest')
    expect(target.search).toBe('')
    expect(target.hash).toMatch(/^#[a-f0-9]{64}$/)
    await link.click()
    await expect(page.locator('.appointment')).toContainText('Confirmation Patient')
    expect(statusReads).toBe(0)
    await noPrompt(page)
  })
}

test('device permission alone does not claim an account subscription; failed lookup stays unknown',async({page})=>{
  await page.context().setExtraHTTPHeaders({Origin:origin,'CF-Connecting-IP':'192.0.2.150'})
  const id=crypto.randomUUID(),endpoint='https://fcm.googleapis.com/fcm/send/'+id
  await signInGoogle(page.request,{sub:id,email:id+'@example.test',name:'Confirmation Patient'})
  await device(page,'granted',endpoint)
  await submit(page,'en')
  await expect(page.getByRole('link',{name:tr('en','bookingEnableNotifications'),exact:true})).toBeVisible()
  await page.route('**/api/push/status',route=>route.fulfill({status:503,json:{error:'unavailable'}}))
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.getByText(tr('en','bookingNotificationsUnknown'),{exact:true})).toBeVisible()
  await expect(page.getByRole('link',{name:tr('en','bookingEnableNotifications'),exact:true})).toHaveCount(0)
  await expect(page.getByRole('link',{name:tr('en','notificationsShortcut'),exact:true})).toHaveAttribute('href','/en/portal#notifications')
  await noPrompt(page)
})
