import {expect,test,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {signInGoogle} from './google-fixture'
import {pushFixture} from './push-checks'
import {tr} from '../../frontend/src/words'
import type {Lang} from '../../shared/clinic'

const origin='http://127.0.0.1:8792'
// Isolate this suite's test clients from the existing OAuth abuse-limit tests.
test.use({extraHTTPHeaders:{Origin:origin,'CF-Connecting-IP':'192.0.2.44'}})
async function account(page:Page,lang:Lang='en',existing=false){
  const identity=crypto.randomUUID()
  await signInGoogle(page.request,{sub:identity,email:identity+'@example.test',name:'Notification Patient'})
  const keys=(await pushFixture()).keys
  await page.addInitScript(({keys,identity,existing})=>{
    localStorage.setItem('intimacare-tour','skipped')
    let permission:NotificationPermission='default',failure='',answer:NotificationPermission='granted'
    const endpoint='https://fcm.googleapis.com/fcm/send/'+identity
    const device={endpoint,options:{applicationServerKey:null as ArrayBuffer|null},toJSON:()=>({endpoint,keys}),unsubscribe:async()=>{subscription=null;return true}}
    let subscription=existing?device:null
    Object.defineProperty(Notification,'permission',{get:()=>permission})
    Notification.requestPermission=async()=>{permission=answer;return permission}
    PushManager.prototype.getSubscription=async()=>subscription as unknown as PushSubscription|null
    PushManager.prototype.subscribe=async()=>{
      if(failure)throw new DOMException('Push service failed',failure)
      subscription=device;return device as unknown as PushSubscription
    }
    Object.assign(window,{pushScenario:(next:{answer?:NotificationPermission;permission?:NotificationPermission;failure?:string;keyMismatch?:boolean})=>{
      if(next.answer)answer=next.answer
      if(next.permission)permission=next.permission
      failure=next.failure??''
      if(next.keyMismatch)device.options.applicationServerKey=new Uint8Array([4,1,2]).buffer
    }})
  },{keys,identity,existing})
  await page.goto('/'+lang+'/portal')
  const button=page.getByRole('button',{name:tr(lang,'pushEnable'),exact:true})
  await expect(button).toBeEnabled()
  return {button,endpoint:'https://fcm.googleapis.com/fcm/send/'+identity}
}
async function scenario(page:Page,next:{answer?:NotificationPermission;permission?:NotificationPermission;failure?:string;keyMismatch?:boolean}){
  await page.evaluate(next=>(window as unknown as {pushScenario:(next:object)=>void}).pushScenario(next),next)
}
const toast=(page:Page)=>page.locator('.toast-message')

for(const lang of ['en','hi'] as const)test('patient subscription is confirmed in D1, removable and responsive '+lang,async({page})=>{
  await page.setViewportSize({width:360,height:800})
  const {button,endpoint}=await account(page,lang)
  let writes=0
  page.on('request',request=>{if(request.url().endsWith('/api/push')&&request.method()==='PUT')writes++})
  await button.click()
  await expect(toast(page)).toHaveText(tr(lang,'pushEnabled'))
  expect(writes).toBe(1)
  expect((await (await page.request.post('/api/push/status',{data:{endpoint}})).json()).subscribed).toBe(true)
  await expect(page.getByText(lang==='en'?'This device Subscribed':'यह डिवाइस सूचनाएँ चालू हैं',{exact:true})).toBeVisible()
  for(const width of [320,360,390,768,1366]){
    await page.setViewportSize({width,height:800})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const header=(await page.locator('.site-header').boundingBox())!,popup=(await page.locator('.toast').boundingBox())!
    expect(popup.y).toBeGreaterThanOrEqual(header.y+header.height-1)
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x+popup.width).toBeLessThanOrEqual(width)
  }
  const violations=(await new AxeBuilder({page}).include('.toast-region').analyze()).violations
  expect(violations).toEqual([])
  await page.setViewportSize({width:360,height:800})
  await page.screenshot({path:'screenshots/patient-notifications-'+lang+'.png'})
  await page.locator('.toast').getByRole('button',{name:lang==='en'?'Close':'बंद करें',exact:true}).click()
  await expect(toast(page)).toHaveCount(0)
  // Loading this page must not silently re-register a device for a different account.
  await page.reload()
  await expect(button).toBeEnabled()
  expect(writes).toBe(1)
  // The mock browser starts without a device subscription after reload. Re-enable it explicitly.
  await button.click()
  const disable=page.getByRole('button',{name:lang==='en'?'Disable device notifications':'डिवाइस सूचनाएँ बंद करें',exact:true})
  await expect(disable).toBeEnabled()
  await disable.click()
  await expect(toast(page)).toHaveText(tr(lang,'pushDisabled'))
  expect((await (await page.request.post('/api/push/status',{data:{endpoint}})).json()).subscribed).toBe(false)
})

test('denied, dismissed and browser transport failures have actionable toasts and no API write',async({page})=>{
  const {button}=await account(page)
  let writes=0
  page.on('request',request=>{if(request.url().endsWith('/api/push')&&request.method()==='PUT')writes++})
  for(const [answer,failure,text] of [
    ['denied','','Allow notifications for this site'],
    ['default','','Notification permission was not granted'],
    ['granted','AbortError','Use Google services for push messaging'],
    ['granted','InvalidAccessError','public key is invalid'],
  ] as const){
    await scenario(page,{answer,failure});await button.click()
    await expect(toast(page)).toContainText(text)
    await expect(page.getByText('This device Not subscribed',{exact:true})).toBeVisible()
    expect(writes).toBe(0)
  }
  await expect(toast(page)).toHaveCount(1)
  await expect(toast(page)).toHaveCount(0,{timeout:6500})
})

test('server, network and endpoint ownership failures never show success; retry succeeds',async({page})=>{
  const {button,endpoint}=await account(page)
  for(const failure of ['network','server','ownership']){
    await page.route('**/api/push',route=>failure==='network'?route.abort('internetdisconnected'):route.fulfill({status:failure==='server'?503:409,json:{error:failure==='server'?'unavailable':'pushAccountConflict'}}))
    await button.click()
    await expect(toast(page)).toContainText(failure==='network'?'connection':failure==='server'?'Could not save notification settings':'subscribed to another account')
    await expect(page.getByText('This device Not subscribed',{exact:true})).toBeVisible()
    expect((await (await page.request.post('/api/push/status',{data:{endpoint}})).json()).subscribed).toBe(false)
    expect(await page.evaluate(async()=>await (await navigator.serviceWorker.ready).pushManager.getSubscription())).toBe(null)
    await page.unroute('**/api/push')
  }
  await button.click()
  await expect(toast(page)).toContainText('notifications enabled')
})

test('foreign browser registration is not claimed or deleted on page load or failed enable',async({page})=>{
  await page.route('**/api/push',route=>route.fulfill({status:409,json:{error:'pushAccountConflict'}}))
  let writes=0
  page.on('request',request=>{if(request.url().endsWith('/api/push')&&request.method()==='PUT')writes++})
  const {button}=await account(page,'en',true)
  expect(writes).toBe(0)
  await expect(page.getByText('This device Not subscribed',{exact:true})).toBeVisible()
  await button.click()
  await expect(toast(page)).toContainText('subscribed to another account')
  expect(writes).toBe(1)
  expect(await page.evaluate(async()=>!!await (await navigator.serviceWorker.ready).pushManager.getSubscription())).toBe(true)
})

test('pending registration retains loading state and prevents duplicate requests',async({page})=>{
  const {button}=await account(page)
  let release!:()=>void,writes=0
  const gate=new Promise<void>(resolve=>{release=resolve})
  await page.route('**/api/push',async route=>{writes++;await gate;await route.continue()})
  await button.click()
  await expect(button).toBeDisabled()
  await expect(page.getByRole('status',{name:''})).toHaveText('Please wait…')
  await expect(toast(page)).toHaveCount(0)
  expect(writes).toBe(1)
  release()
  await expect(toast(page)).toContainText('notifications enabled')
})

test('missing configuration and unsupported browsers explain why enabling is unavailable',async({page})=>{
  await account(page,'hi')
  await page.route('**/api/push/status',route=>route.fulfill({json:{configured:false,subscribed:false}}))
  await page.reload()
  await expect(page.getByText('क्लिनिक की पुश सूचना सेटिंग अभी बाकी है।',{exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:tr('hi','pushEnable'),exact:true})).toBeDisabled()
  await page.addInitScript(()=>{delete (window as unknown as {PushManager?:unknown}).PushManager})
  await page.reload()
  await expect(page.getByText('इस ब्राउज़र या इंस्टॉलेशन में पुश सूचनाएँ उपलब्ध नहीं हैं।',{exact:true})).toBeVisible()
})

test('status lookup failure can be retried and does not block appointment history',async({page})=>{
  await account(page)
  await page.route('**/api/push/status',route=>route.fulfill({status:503,json:{error:'unavailable'}}))
  await page.reload()
  await expect(toast(page)).toContainText('Could not save notification settings')
  await expect(page.getByRole('heading',{name:'Appointment history',exact:true})).toBeVisible()
  const enable=page.getByRole('button',{name:tr('en','pushEnable'),exact:true})
  await expect(enable).toBeEnabled()
  await page.unroute('**/api/push/status')
  await enable.click()
  await expect(toast(page)).toContainText('notifications enabled')
})

test('service worker startup timeout is explained and loading finishes',async({page})=>{
  await account(page)
  await page.addInitScript(()=>{
    const pending=new Promise(()=>{})
    Object.defineProperty(navigator.serviceWorker,'ready',{get:()=>{document.documentElement.dataset.pushWorkerWait='started';return pending}})
  })
  await page.clock.install()
  await page.reload()
  // Wait for this component's timer, rather than the earlier account/history loader.
  await expect(page.locator('#notifications').locator('..').getByRole('status')).toHaveText('Please wait…')
  await expect(page.locator('html')).toHaveAttribute('data-push-worker-wait','started')
  await page.clock.fastForward(12100)
  await expect(toast(page)).toContainText('Notification service worker is not ready')
  await expect(page.getByRole('button',{name:tr('en','pushEnable'),exact:true})).toBeEnabled()
})

test('a registration using another VAPID key is explained without deleting it',async({page})=>{
  const {button}=await account(page,'en',true)
  await scenario(page,{keyMismatch:true})
  await button.click()
  await expect(toast(page)).toContainText('existing subscription key')
  expect(await page.evaluate(async()=>!!await (await navigator.serviceWorker.ready).pushManager.getSubscription())).toBe(true)
})

test('Hindi permission and server errors are translated; toasts respect display controls',async({page})=>{
  await page.setViewportSize({width:320,height:568})
  const {button}=await account(page,'hi')
  await scenario(page,{answer:'denied'})
  await button.click()
  await expect(toast(page)).toHaveText(tr('hi','pushPermissionRequired'))
  for(const theme of ['light','dark','contrast']){
    await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.text='largest'},theme)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    expect((await new AxeBuilder({page}).include('.toast-region').analyze()).violations).toEqual([])
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await scenario(page,{answer:'granted'})
  await page.route('**/api/push',route=>route.fulfill({status:503,json:{error:'unavailable'}}))
  await button.click()
  await expect(toast(page)).toHaveText(tr('hi','pushServerError'))
  await expect(page.locator('.toast')).toHaveCount(1)
})

test('Android installed-app mode refreshes on resume and explains app-level permission failure',async({page})=>{
  await page.setViewportSize({width:360,height:800})
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (Linux; Android 14) Chrome/131.0.0.0 Mobile Safari/537.36'})
    const original=window.matchMedia.bind(window)
    window.matchMedia=query=>{
      const media=original(query)
      if(query==='(display-mode: standalone)')Object.defineProperty(media,'matches',{value:true})
      return media
    }
  })
  const {button,endpoint}=await account(page)
  await scenario(page,{answer:'denied'})
  await button.click()
  await expect(toast(page)).toHaveText(tr('en','pushAppPermissionRequired'))
  await scenario(page,{permission:'granted',answer:'granted'})
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByText('Browser permission Allowed',{exact:true})).toBeVisible()
  await button.click()
  const disable=page.getByRole('button',{name:tr('en','pushDisable'),exact:true})
  await expect(disable).toBeEnabled()
  expect((await page.request.post('/api/push/disable',{data:{endpoint}})).ok()).toBe(true)
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await expect(button).toBeEnabled()
  await expect(page.getByText('This device Not subscribed',{exact:true})).toBeVisible()
  await button.click()
  await expect(disable).toBeEnabled()
  expect((await (await page.request.post('/api/push/status',{data:{endpoint}})).json()).subscribed).toBe(true)
})
