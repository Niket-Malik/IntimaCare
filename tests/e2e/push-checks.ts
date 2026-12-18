import { expect,type APIRequestContext,type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const prefix='https://fcm.googleapis.com/fcm/send/'
export async function pushFixture(){
  return JSON.parse(await readFile('.wrangler/push-fixture.json','utf8')) as {keys:{p256dh:string;auth:string}}
}
export async function receivedPush(){
  type Message={endpoint:string;data:{kind:string;lang:string;url:string;event:string}}
  try{return JSON.parse(await readFile('.wrangler/push-results.json','utf8')) as Message[]}
  catch{return [] as Message[]}
}
export async function registerPush(context:APIRequestContext,device:string,lang='en'){
  return context.put('/api/push',{data:{endpoint:prefix+device,...await pushFixture(),lang}})
}
export async function checkDoctorPushUI(page:Page,doctor:APIRequestContext,origin:string){
  const keys=(await pushFixture()).keys
  await page.addInitScript(({keys,prefix})=>{
    let permission:NotificationPermission='default'
    let subscription:object|null=null
    let fail=false
    Object.defineProperty(Notification,'permission',{get:()=>permission})
    Object.assign(window,{setPushPermission:(next:NotificationPermission)=>{permission=next;window.dispatchEvent(new Event('focus'))}})
    Object.assign(window,{setPushFailure:(next:boolean)=>{fail=next}})
    Notification.requestPermission=async()=>{permission='granted';return permission}
    PushManager.prototype.getSubscription=async()=>subscription as PushSubscription|null
    PushManager.prototype.subscribe=async()=>{
      if(fail)throw new DOMException('Registration failed - push service error','AbortError')
      subscription={endpoint:prefix+'ui-device',toJSON:()=>({endpoint:prefix+'ui-device',keys}),unsubscribe:async()=>{subscription=null;return true}}
      return subscription as PushSubscription
    }
  },{keys,prefix})
  await page.goto(origin+'/en/dashboard')
  const panel=page.getByRole('region',{name:'Notifications',exact:true})
  await expect(panel.getByText('Browser permission Not requested')).toBeVisible()
  let registrations=0
  const record=(request:import('@playwright/test').Request)=>{if(request.method()==='PUT'&&request.url().endsWith('/api/push'))registrations++}
  page.on('request',record)
  await page.evaluate(()=>(window as unknown as {setPushFailure:(value:boolean)=>void}).setPushFailure(true))
  await panel.getByRole('button',{name:'Enable Notifications',exact:true}).click()
  await expect(page.locator('.toast-message[role=alert]')).toContainText('Use Google services for push messaging')
  await expect(panel.getByText('This device Not subscribed',{exact:true})).toBeVisible()
  expect(registrations).toBe(0)
  await page.evaluate(()=>(window as unknown as {setPushFailure:(value:boolean)=>void}).setPushFailure(false))
  await panel.getByRole('button',{name:'Enable Notifications',exact:true}).click()
  await expect(panel.getByText('This device Subscribed', {exact:true})).toBeVisible()
  expect(registrations).toBe(1)
  page.off('request',record)
  await panel.getByRole('button',{name:'Send Test Notification'}).click()
  await expect(page.locator('.toast-message[role=status]')).toContainText('push service accepted')
  expect((await receivedPush()).some(message=>message.endpoint===prefix+'ui-device'&&message.data.kind==='test')).toBe(true)
  await panel.getByRole('button',{name:'Disable device notifications'}).click()
  await expect(panel.getByText('This device Not subscribed',{exact:true})).toBeVisible()
  expect((await (await doctor.post('/api/push/status',{data:{endpoint:prefix+'ui-device'}})).json()).subscribed).toBe(false)
  await page.evaluate(()=>(window as unknown as {setPushPermission:(value:string)=>void}).setPushPermission('denied'))
  await expect(panel.getByRole('button',{name:'Enable Notifications',exact:true})).toBeDisabled()
  await expect(panel.getByText(/Blocked. Enable notifications/)).toBeVisible()
  for(const [width,height] of [[1366,768],[390,844]]){
    await page.setViewportSize({width,height})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  await page.goto(origin+'/hi/dashboard')
  const hindi=page.getByRole('region',{name:'सूचनाएँ',exact:true})
  await page.evaluate(()=>(window as unknown as {setPushFailure:(value:boolean)=>void}).setPushFailure(true))
  await hindi.getByRole('button',{name:'सूचनाएँ चालू करें',exact:true}).click()
  await expect(page.locator('.toast-message[role=alert]')).toContainText('ब्राउज़र अपनी पुश सेवा से जुड़ नहीं सका')
  await page.evaluate(()=>(window as unknown as {setPushFailure:(value:boolean)=>void}).setPushFailure(false))
  await hindi.getByRole('button',{name:'सूचनाएँ चालू करें',exact:true}).click()
  await expect(hindi.getByText('यह डिवाइस सूचनाएँ चालू हैं',{exact:true})).toBeVisible()
  await hindi.getByRole('button',{name:'परीक्षण सूचना भेजें',exact:true}).click()
  await expect(page.locator('.toast-message[role=status]')).toContainText('पुश सेवा ने परीक्षण स्वीकार किया')
  expect((await receivedPush()).some(message=>message.endpoint===prefix+'ui-device'&&message.data.kind==='test'&&message.data.lang==='hi')).toBe(true)
  await hindi.getByRole('button',{name:'डिवाइस सूचनाएँ बंद करें'}).click()
}
