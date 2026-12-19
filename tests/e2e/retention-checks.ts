import {expect,type Page,type APIRequestContext} from '@playwright/test'
import {tr} from '../../frontend/src/words'
import type {Appointment} from '../../shared/clinic'
export async function checkRetention(page:Page,doctor:APIRequestContext,patient:APIRequestContext,guest:APIRequestContext){
  const items=(await (await doctor.get('/api/doctor/appointments')).json()).items as Appointment[]
  const walk=items.find(item=>item.name==='Walk-in demo')!
  for(const item of items.filter(item=>['declined','cancelled'].includes(item.state))){
    expect(item.final_status_at).toBe(item.updated_at)
    expect(item.final_status_at).toBeGreaterThan(0)
  }
  expect(walk.state).toBe('accepted')
  expect(walk.final_status_at).toBeNull()
  expect((await patient.post('/api/doctor/appointments/'+walk.id,{data:{state:'completed'}})).status()).toBe(403)
  expect((await guest.get('/api/doctor/retention')).status()).toBe(403)
  expect((await doctor.post('/api/doctor/retention',{data:{before:'2099-01-01',confirmed:true}})).status()).toBe(400)
  const target='/hi/dashboard#appointment='+walk.id
  await page.setViewportSize({width:360,height:800})
  await page.goto(target)
  await expect(page.getByRole('button',{name:tr('hi','markCompleted'),exact:true})).toBeVisible()
  let finishFailure!:()=>void
  const pendingFailure=new Promise<void>(resolve=>{finishFailure=resolve})
  const holdRoute='**/api/doctor/appointments/'+walk.id+'/holds'
  await page.route(holdRoute,async route=>{await pendingFailure;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'unavailable'})})})
  const legal=page.getByLabel(tr('hi','legalHold'),{exact:true})
  await legal.check()
  await expect(legal).toBeDisabled()
  finishFailure()
  await expect(legal).not.toBeChecked()
  await expect(page.getByRole('alert')).toContainText(tr('hi','unavailable'))
  await page.unroute(holdRoute)
  expect((await (await doctor.get('/api/doctor/appointments/'+walk.id)).json()).item.legal_hold).toBe(0)
  await page.getByLabel(tr('hi','legalHold'),{exact:true}).check()
  await expect.poll(async()=>(await (await doctor.get('/api/doctor/appointments/'+walk.id)).json()).item.legal_hold).toBe(1)
  await page.getByLabel(tr('hi','unresolvedIssue'),{exact:true}).check()
  await expect.poll(async()=>(await (await doctor.get('/api/doctor/appointments/'+walk.id)).json()).item.unresolved_issue).toBe(1)
  await page.goto('/en/dashboard#appointment='+walk.id)
  const before=Date.now()
  await page.getByRole('button',{name:tr('en','markCompleted'),exact:true}).click()
  await page.getByRole('dialog').getByRole('button',{name:tr('en','markCompleted'),exact:true}).click()
  await expect(page.locator('.badge')).toHaveText('Completed')
  const completed=(await (await doctor.get('/api/doctor/appointments/'+walk.id)).json()).item
  expect(completed.completed_at).toBeGreaterThanOrEqual(before)
  expect(completed.final_status_at).toBe(completed.completed_at)
  expect(completed.legal_hold).toBe(1)
  expect(completed.unresolved_issue).toBe(1)
  for(const state of ['completed','cancelled','accepted'])expect((await doctor.post('/api/doctor/appointments/'+walk.id,{data:{state}})).status()).toBe(409)
  const filtered=(await (await doctor.get('/api/doctor/appointments?state=completed')).json()).items
  expect(filtered.map((item:Appointment)=>item.id)).toContain(walk.id)
  const snapshot=await (await doctor.get('/api/doctor/appointments')).json()
  const report=await (await doctor.get('/api/doctor/retention')).json()
  expect(report).toMatchObject({dryRun:true,removed:0,partial:false})
  expect(report.counts.legal_hold).toBeGreaterThanOrEqual(1)
  expect(JSON.stringify(report)).not.toContain(walk.name)
  expect(await (await doctor.get('/api/doctor/appointments')).json()).toEqual(snapshot)
  for(const lang of ['en','hi'] as const)for(const width of [360,1366]){
    await page.setViewportSize({width,height:900})
    await page.goto('/'+lang+'/dashboard#appointment='+walk.id)
    // Same-document fragment navigation can preserve the previous Tools tab.
    await page.getByRole('button',{name:tr(lang,'requests'),exact:true}).click()
    await expect(page.locator('.badge')).toHaveText(tr(lang,'completed'))
    await expect(page.getByText(tr(lang,'completedAt')+':',{exact:false})).toBeVisible()
    await page.getByRole('button',{name:tr(lang,'tools'),exact:true}).click()
    await page.getByRole('button',{name:tr(lang,'retentionPreview'),exact:true}).click()
    await expect(page.getByText(tr(lang,'retentionNoPurge'),{exact:true})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
}
