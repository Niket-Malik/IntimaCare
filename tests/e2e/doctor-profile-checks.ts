import { expect, type APIRequestContext, type Page } from '@playwright/test'
import { pair, type Clinic } from '../../shared/clinic'

export async function checkDoctorProfiles(editor:Page,doctor:APIRequestContext,origin:string){
  const original:Clinic=await (await doctor.get('/api/doctor/content')).json()
  expect(original.doctorProfiles).toHaveLength(2)
  expect(original.doctorProfiles[0]).toMatchObject({
    name:pair('Existing clinic profile','मौजूदा क्लिनिक परिचय'),
    qualifications:pair('Existing qualifications','मौजूदा योग्यता'),
    biography:pair('Existing profile biography','मौजूदा जीवन परिचय'),
  })
  expect(original.doctorProfiles[1].name).toEqual(pair('',''))
  const visitor=await editor.context().newPage()
  try{
    await visitor.goto(origin+'/en/doctor')
    await expect(visitor.locator('.doctor-profile')).toHaveCount(2)
    await expect(visitor.getByRole('heading',{name:'Existing clinic profile'})).toBeVisible()
    await expect(visitor.getByRole('heading',{name:'Doctor profile 2'})).toBeVisible()

    await editor.goto(origin+'/en/dashboard')
    await editor.getByRole('button',{name:'Website content',exact:true}).click()
    const values=[1,2].map(n=>({
      name:pair('Test clinician '+n,'परीक्षण डॉक्टर '+n),
      qualifications:pair('Test qualification '+n,'परीक्षण योग्यता '+n),
      experience:pair('Test experience '+n,'परीक्षण अनुभव '+n),
      specialty:pair('Test specialization '+n,'परीक्षण विशेषज्ञता '+n),
      biography:pair('Test biography '+n,'परीक्षण परिचय '+n),
      photo:'https://profiles.example.test/clinician-'+n+'.png',
    }))
    const fields=[['name','Doctor name'],['qualifications','Qualifications'],['experience','Experience'],['specialty','Specialization'],['biography','Biography']] as const
    for(const [index,value] of values.entries()){
      const profile=editor.getByRole('group',{name:'Doctor profile '+(index+1),exact:true})
      for(const [field,label] of fields){
        await profile.getByRole('textbox',{name:label+' · English',exact:true}).fill(value[field].en)
        await profile.getByRole('textbox',{name:label+' · हिन्दी',exact:true}).fill(value[field].hi)
      }
      await profile.getByLabel('Verified photo URL (HTTPS)',{exact:true}).fill(value.photo)
    }
    async function save(){
      const response=editor.waitForResponse(r=>r.url().endsWith('/api/doctor/content')&&r.request().method()==='PUT')
      await editor.getByRole('button',{name:'Save changes',exact:true}).click()
      expect((await response).ok()).toBeTruthy()
      await expect(editor.getByRole('status')).toHaveText('Saved')
    }
    await save()
    const stored:Clinic=await (await doctor.get('/api/doctor/content')).json()
    expect(stored.doctorProfiles).toMatchObject(values)
    expect(stored.schedule).toEqual(original.schedule)
    expect(stored.fee).toBe(original.fee)
    expect(stored.services).toEqual(original.services)
    expect(stored.primaryContact).toBe(original.primaryContact)
    const rejected=await doctor.put('/api/doctor/content',{data:{...stored,doctorProfiles:[...stored.doctorProfiles,stored.doctorProfiles[0]]}})
    expect(rejected.status()).toBe(400)

    await editor.getByRole('group',{name:'Doctor profile 2',exact:true}).getByRole('textbox',{name:'Biography · हिन्दी',exact:true}).fill('बदला हुआ परीक्षण परिचय')
    values[1].biography.hi='बदला हुआ परीक्षण परिचय'
    await save()
    const saved:Clinic=await (await doctor.get('/api/doctor/content')).json()
    expect(saved.doctorProfiles[0]).toEqual(stored.doctorProfiles[0])
    expect(saved.doctorProfiles[1].biography).toEqual(values[1].biography)

    await visitor.route('https://profiles.example.test/**',route=>route.fulfill({
      contentType:'image/svg+xml',
      body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="100%" height="100%" fill="#e1ebdd"/></svg>',
    }))
    for(const [width,height] of [[1366,768],[390,844]]){
      await visitor.setViewportSize({width,height})
      for(const lang of ['en','hi'] as const){
        for(const path of ['', '/doctor']){
          await visitor.goto(origin+'/'+lang+path)
          const profiles=visitor.locator('.doctor-profile')
          await expect(profiles).toHaveCount(2)
          for(const [index,value] of values.entries()){
            const profile=profiles.nth(index)
            await expect(profile.getByRole('heading',{name:value.name[lang]})).toBeVisible()
            for(const field of ['qualifications','experience','specialty','biography'] as const){
              await expect(profile.getByText(value[field][lang],{exact:true})).toBeVisible()
            }
            await expect(profile.getByRole('img',{name:value.name[lang]})).toHaveAttribute('src',value.photo)
          }
          await expect(visitor.locator('#main-menu > a[href="/'+lang+'/doctor"]')).toHaveText(lang==='en'?'Our Doctors':'हमारे डॉक्टर')
          const [left,right]=await Promise.all([profiles.nth(0).boundingBox(),profiles.nth(1).boundingBox()])
          if(width>767){expect(left!.y).toBe(right!.y);expect(left!.x).toBeLessThan(right!.x)}
          else {expect(left!.x).toBe(right!.x);expect(left!.y).toBeLessThan(right!.y)}
          expect(await visitor.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
          const booking=visitor.locator('.doctor-profiles .button')
          await expect(booking).toHaveCount(1)
          await expect(booking).toHaveAttribute('href','/'+lang+'/book')
        }
      }
    }
  }finally{
    await visitor.close()
    expect((await doctor.put('/api/doctor/content',{data:original})).ok()).toBeTruthy()
  }
}
