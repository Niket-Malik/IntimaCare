import {expect,type Page,type APIRequestContext} from '@playwright/test'
import type {Clinic} from '../../shared/clinic'
import {serviceCategories} from '../../shared/service-categories'
import {tr} from '../../frontend/src/words'

export async function checkServiceAdding(page:Page,doctor:APIRequestContext,original:Clinic){
  const origin=new URL(page.url()).origin
  for(const lang of ['en','hi'] as const)for(const category of serviceCategories){
    await page.goto(origin+'/'+lang+'/dashboard')
    await page.getByRole('button',{name:tr(lang,'website'),exact:true}).click()
    const group=page.getByRole('group',{name:tr(lang,category),exact:true})
    const add=group.getByRole('button',{name:tr(lang,'add'),exact:true})
    // All three categories must allow adding beyond the twelve initial total entries.
    await expect(add).toBeEnabled()
    await add.click()
    const draft=group.locator('.card').last()
    await expect(add).toBeDisabled()
    let writes=0
    const listener=(request:{method:()=>string;url:()=>string})=>{if(request.method()==='PUT'&&request.url().endsWith('/api/doctor/content'))writes++}
    page.on('request',listener)
    try{
      await page.getByRole('button',{name:tr(lang,'save'),exact:true}).click()
      await expect(draft.locator('.contact-field-error')).toHaveCount(4)
      await expect(draft.getByLabel(tr(lang,'title')+' · हिन्दी',{exact:true})).toHaveAttribute('aria-invalid','true')
      expect(writes).toBe(0)
      const entry={
        title:{en:'Added '+category+' topic',hi:category+' का नया परामर्श विषय'},
        short:{en:'Added consultation summary for '+category+'.',hi:category+' के लिए जोड़ा गया परामर्श विवरण।'},
      }
      await draft.getByLabel(tr(lang,'title')+' · English',{exact:true}).fill(entry.title.en)
      await draft.getByLabel(tr(lang,'title')+' · हिन्दी',{exact:true}).fill(entry.title.hi)
      await draft.getByLabel(tr(lang,'summary')+' · English',{exact:true}).fill(entry.short.en)
      await draft.getByLabel(tr(lang,'summary')+' · हिन्दी',{exact:true}).fill('   ')
      await expect(add).toBeDisabled()
      await draft.getByLabel(tr(lang,'summary')+' · हिन्दी',{exact:true}).fill(entry.short.hi)
      await expect(add).toBeEnabled()
      await page.getByRole('button',{name:tr(lang,'save'),exact:true}).click()
      await expect(page.getByRole('status')).toHaveText(tr(lang,'saved'))
      expect(writes).toBe(1)
      const saved=await (await doctor.get('/api/doctor/content')).json() as Clinic
      expect(saved.services.slice(0,original.services.length)).toEqual(original.services)
      expect(saved.services.at(-1)).toEqual({...entry,category,detail:{en:'',hi:''}})
      // Server-side validation must also reject a direct incomplete bilingual write.
      const bad=structuredClone(saved)
      bad.services.at(-1)!.title.hi=' '
      const rejected=await doctor.put('/api/doctor/content',{data:bad})
      expect(rejected.status()).toBe(400)
      expect((await rejected.json()).error).toBe('serviceFieldsInvalid')
      expect((await (await doctor.get('/api/doctor/content')).json()).services).toEqual(saved.services)
      for(const suffix of ['','/services']){
        await page.goto(origin+'/'+lang+suffix)
        await page.getByRole('tab',{name:tr(lang,category),exact:true}).click()
        await expect(page.locator('.service-card').last()).toContainText(entry.title[lang])
        await expect(page.locator('.service-card').last()).toContainText(entry.short[lang])
      }
    }finally{
      page.off('request',listener)
      expect((await doctor.put('/api/doctor/content',{data:original})).ok()).toBeTruthy()
    }
  }
}
