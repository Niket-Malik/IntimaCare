import { expect, type APIRequestContext, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import type { Clinic } from '../../shared/clinic'

export async function checkContactSettings(editor:Page,doctor:APIRequestContext,guest:APIRequestContext,origin:string){
  // The 555-01xx range is reserved for fictional numbers. External navigation is intercepted.
  const numbers=['+12025550101','+12025550102']
  const original:Clinic=await (await doctor.get('/api/doctor/content')).json()
  const update=(settings:Clinic)=>doctor.put('/api/doctor/content',{data:settings})
  const legacyAddress='Contact test street'
  const localizedAddress={en:legacyAddress,hi:legacyAddress}
  expect((await update({...original,address:localizedAddress,city:localizedAddress,seo:localizedAddress,email:'contact@example.test'})).ok()).toBeTruthy()
  const visitor=await editor.context().newPage()
  const section=visitor.locator('main .contact-page')
  const sectionStyle=()=>section.evaluate(root=>{
    const elements=[root,...root.querySelectorAll('.contact-heading, .contact-number-card, .contact-card-heading, .contact-number, .icon-tile, .contact-actions, .contact-actions .button')]
    return elements.map(element=>{
      const style=getComputedStyle(element)
      const {width,height}=element.getBoundingClientRect()
      return [style.backgroundColor,style.color,style.fontSize,style.lineHeight,style.padding,style.margin,style.gap,style.borderRadius,Math.round(width),Math.round(height)]
    })
  })
  try {
    for(const route of ['/en','/en/contact']){
      await visitor.goto(origin+route)
      await expect(section.locator('.contact-number-card')).toHaveCount(0)
      await expect(section.getByText('The clinic’s contact numbers have not been published yet.')).toBeVisible()
    }

    await editor.getByRole('button',{name:'Website content',exact:true}).click()
    const primary=editor.getByLabel('Primary Contact Number',{exact:true})
    const secondary=editor.getByLabel('Secondary Contact Number',{exact:true})
    const save=editor.getByRole('button',{name:'Save changes',exact:true})
    await primary.fill('2025550101')
    await save.click()
    await expect(primary).toHaveAttribute('aria-invalid','true')
    await expect(editor.getByRole('alert')).toHaveText(/Enter a phone number beginning with/)
    expect((await update({...original,primaryContact:'2025550101'})).status()).toBe(400)
    await primary.fill('+1 202-555-0101')
    await secondary.fill(numbers[1])
    await save.click()
    await expect(editor.getByRole('status')).toHaveText('Saved')

    const persisted:Clinic=await (await doctor.get('/api/doctor/content')).json()
    expect([persisted.primaryContact,persisted.secondaryContact]).toEqual(numbers)
    const response=await guest.get('/en/contact')
    const publicHtml=await response.text()
    for(const number of numbers)expect(publicHtml).toContain('href="tel:'+number+'"')
    expect(publicHtml).not.toContain(legacyAddress)
    const homeResponse=await guest.get('/en')
    const homeHtml=await homeResponse.text()
    for(const number of numbers)expect(homeHtml).toContain('href="tel:'+number+'"')
    expect(homeResponse.headers()['cache-control']).toBe(response.headers()['cache-control'])
    for(const [width,height] of [[1366,768],[390,844]]){
      await visitor.setViewportSize({width,height})
      for(const lang of ['en','hi']){
        await visitor.goto(origin+'/'+lang+'/contact')
        const email=visitor.locator('.contact-email')
        await expect(email).toBeVisible()
        const centered=await email.evaluate(element=>{const link=element.getBoundingClientRect(),parent=element.parentElement!.getBoundingClientRect();return Math.abs(link.left+link.width/2-parent.left-parent.width/2)<2})
        expect(centered).toBe(true)
        const cards=visitor.locator('main .contact-number-card')
        const labels=lang==='en'?['Primary Contact Number','Secondary Contact Number']:['मुख्य संपर्क नंबर','दूसरा संपर्क नंबर']
        const call=lang==='en'?'Call Now':'अभी फ़ोन करें'
        const chat=lang==='en'?'Chat on WhatsApp':'WhatsApp पर चैट करें'
        await expect(cards).toHaveCount(2)
        await expect(visitor.locator('main address, main .hours-grid, main .fee')).toHaveCount(0)
        expect(await visitor.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const first=await cards.nth(0).boundingBox(), second=await cards.nth(1).boundingBox()
        if(width>=700)expect(second!.x).toBeGreaterThan(first!.x)
        else expect(second!.y).toBeGreaterThan(first!.y)
        const metadata=await visitor.locator('meta[name=description]').getAttribute('content')
        expect(metadata).not.toContain(legacyAddress)
        const structured=await visitor.locator('script[type="application/ld+json"]').textContent()
        expect(structured).not.toContain(legacyAddress)
        expect(JSON.parse(structured!).mainEntity.contactPoint.map((point:{telephone:string})=>point.telephone)).toEqual(numbers)
        await visitor.evaluate(()=>document.fonts.ready)
        const dedicatedStyles=await sectionStyle()
        const dedicatedLinks=await section.locator('.contact-actions a').evaluateAll(links=>links.map(link=>link.getAttribute('href')))
        for(const [index,number] of numbers.entries()){
          const card=visitor.getByRole('article',{name:labels[index]})
          await expect(card.getByText(number,{exact:true})).toBeVisible()
          const dial=card.getByRole('link',{name:call+' · '+labels[index]})
          const message=card.getByRole('link',{name:chat+' · '+labels[index]})
          await expect(dial).toHaveAttribute('href','tel:'+number)
          await expect(message).toHaveAttribute('href','https://wa.me/'+number.slice(1))
          if(lang==='en'){
            const link=await dial.elementHandle()
            await link!.evaluate(element=>element.addEventListener('click',event=>{
              event.preventDefault()
              document.documentElement.dataset.dialTarget=element.getAttribute('href')!
            },{once:true}))
            await dial.press('Enter')
            await expect(visitor.locator('html')).toHaveAttribute('data-dial-target','tel:'+number)
            const destination='https://wa.me/'+number.slice(1)
            await visitor.route(destination,route=>route.fulfill({status:204}))
            const request=visitor.waitForRequest(destination)
            await message.click()
            await request
          }
        }
        await visitor.goto(origin+'/'+lang)
        await expect(section.locator('address, .contact-card')).toHaveCount(0)
        await expect(section.getByRole('heading',{name:lang==='en'?'Contact':'संपर्क',level:2})).toBeVisible()
        for(const [index,number] of numbers.entries()){
          await expect(section.getByRole('article',{name:labels[index]}).getByText(number,{exact:true})).toBeVisible()
        }
        expect(await section.locator('.contact-actions a').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(dedicatedLinks)
        await visitor.evaluate(()=>document.fonts.ready)
        expect(await sectionStyle()).toEqual(dedicatedStyles)
        const hours='/'+lang+'/hours'
        await expect(visitor.locator('#main-menu a[href="'+hours+'"]')).toHaveCount(1)
        await visitor.goto(origin+hours)
        await expect(visitor.locator('main .hours-grid .fee')).toBeVisible()
      }
    }

    await visitor.setViewportSize({width:320,height:568})
    await visitor.goto(origin+'/en/contact')
    await visitor.getByRole('button',{name:'Help & accessibility'}).click()
    await visitor.getByRole('combobox',{name:'Text size'}).selectOption('largest')
    const theme=visitor.getByRole('combobox',{name:'Color theme'})
    await theme.selectOption('dark')
    await expect(visitor.locator('html')).toHaveAttribute('data-theme','dark')
    await theme.selectOption('contrast')
    await expect(visitor.locator('html')).toHaveAttribute('data-theme','contrast')
    await visitor.getByRole('button',{name:'Start guided tour'}).click()
    await expect(visitor.locator('.driver-popover')).toContainText('Choose Call Now')
    await visitor.keyboard.press('Escape')
    await expect(visitor.locator('.driver-popover')).toHaveCount(0)
    expect(await visitor.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const accessibility=await new AxeBuilder({page:visitor}).include('.contact-page').analyze()
    expect(accessibility.violations).toEqual([])
    await visitor.evaluate(()=>document.fonts.ready)
    const dedicatedAccessibleStyles=await sectionStyle()
    await visitor.goto(origin+'/en')
    await expect(visitor.locator('html')).toHaveAttribute('data-theme','contrast')
    await expect(visitor.locator('html')).toHaveAttribute('data-text','largest')
    await visitor.evaluate(()=>document.fonts.ready)
    expect(await sectionStyle()).toEqual(dedicatedAccessibleStyles)

    await editor.goto(origin+'/hi/dashboard')
    await editor.getByRole('button',{name:'वेबसाइट की जानकारी',exact:true}).click()
    const secondaryHindi=editor.getByLabel('दूसरा संपर्क नंबर',{exact:true})
    await secondaryHindi.fill('+012')
    await editor.getByRole('button',{name:'बदलाव सहेजें',exact:true}).click()
    await expect(secondaryHindi).toHaveAttribute('aria-invalid','true')
    await expect(editor.getByRole('alert')).toHaveText(/कुल 8 से 15 अंक हों/)
    await secondaryHindi.fill('')
    await editor.getByRole('button',{name:'बदलाव सहेजें',exact:true}).click()
    await expect(editor.getByRole('status')).toHaveText('सहेज दिया गया')
    for(const route of ['/hi','/hi/contact']){
      await visitor.goto(origin+route)
      await expect(section.locator('.contact-number-card')).toHaveCount(1)
      await expect(section.getByRole('article',{name:'मुख्य संपर्क नंबर'})).toBeVisible()
      await expect(section.getByRole('article',{name:'दूसरा संपर्क नंबर'})).toHaveCount(0)
    }
  } finally {
    await visitor.close()
    expect((await update(original)).ok()).toBeTruthy()
  }
}
