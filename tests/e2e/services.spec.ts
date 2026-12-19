import { expect,test } from '@playwright/test'
import { initialServices, initialClinic } from '../../shared/clinic'
import { serviceCategories } from '../../shared/service-categories'
import { tr } from '../../frontend/src/words'
import AxeBuilder from '@axe-core/playwright'

for(const [width,height] of [[320,700],[768,1024],[1366,768]]){
  test('the bilingual service catalog fits a '+width+'px viewport',async({page})=>{
    await page.setViewportSize({width,height})
    await page.addInitScript(()=>localStorage.setItem('intimacare-tour','skipped'))
    for(const lang of ['en','hi'] as const){
      for(const route of ['','/services']){
        await page.goto('/'+lang+route)
        const cards=page.locator('.service-card')
        await expect(cards).toHaveCount(4)
        const data=await page.locator('script[type="application/ld+json"]').allTextContents()
        const list=data.map(text=>JSON.parse(text)).find(schema=>schema['@type']==='ItemList')
        expect(list.itemListElement.map((entry:{item:{name:string}})=>entry.item.name)).toEqual(initialServices.map(service=>service.title[lang]))
        if(route==='')await expect(page.locator('meta[name=description]')).toHaveAttribute('content',tr(lang,'homeSeo'))
        else await expect(page.locator('meta[name=description]')).toHaveAttribute('content',new RegExp(initialServices[0].title[lang].split(' (')[0]))
        for(const [index,service] of initialServices.entries()){
          const card=cards.nth(index)
          await expect(card.getByRole('heading')).toHaveText(service.title[lang])
          await expect(card.locator('p')).toHaveText(service.short[lang])
          await expect(card.getByRole('link')).toHaveAttribute('href','/'+lang+'/book')
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const boxes=await Promise.all((await cards.all()).map(card=>card.boundingBox()))
        const [first,second,third,fourth]=boxes.map(box=>box!)
        if(width>767){
          expect(first.y).toBe(second.y)
          expect(third.y).toBe(fourth.y)
          expect(first.x).toBe(third.x)
          expect(second.x).toBeGreaterThan(first.x)
          expect(third.y).toBeGreaterThan(first.y)
          expect(new Set(boxes.map(box=>box!.height)).size).toBe(1)
        }else{
          expect(new Set(boxes.map(box=>box!.x)).size).toBe(1)
          expect(second.y).toBeGreaterThan(first.y)
        }
        const tabs=page.getByRole('tablist',{name:tr(lang,'serviceCategories')})
        await expect(tabs.getByRole('tab',{name:tr(lang,'men'),exact:true})).toHaveAttribute('aria-selected','true')
        for(const category of serviceCategories){
          const tab=tabs.getByRole('tab',{name:tr(lang,category),exact:true})
          await tab.click()
          await expect(tab).toHaveAttribute('aria-selected','true')
          await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby',await tab.getAttribute('id') as string)
          await expect(cards).toHaveCount(4)
          for(const [i,item] of initialClinic.services.filter(s=>s.category===category).entries()){
            await expect(cards.nth(i).getByRole('heading')).toHaveText(item.title[lang])
            await expect(cards.nth(i).getByRole('link')).toHaveAttribute('href','/'+lang+'/book')
          }
          expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        }
        await tabs.getByRole('tab',{name:tr(lang,'couples'),exact:true}).press('Home')
        await expect(tabs.getByRole('tab',{name:tr(lang,'men'),exact:true})).toBeFocused()
        await page.keyboard.press('ArrowRight')
        await expect(tabs.getByRole('tab',{name:tr(lang,'women'),exact:true})).toBeFocused()
        await page.keyboard.press('End')
        await expect(tabs.getByRole('tab',{name:tr(lang,'couples'),exact:true})).toBeFocused()
        await tabs.evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY+160))
        const header=(await page.locator('.site-header').boundingBox())!
        const sticky=(await tabs.boundingBox())!
        expect(Math.abs(sticky.y-header.height)).toBeLessThan(2)
        if(route==='/services'){
          for(const theme of ['dark','contrast']){
            await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme)
            expect((await new AxeBuilder({page}).include('.services-catalog').analyze()).violations).toEqual([])
          }
          await page.evaluate(()=>delete document.documentElement.dataset.theme)
        }
      }
      await page.locator('.service-card').last().getByRole('link').click()
      await expect(page).toHaveURL('/'+lang+'/book')
      await expect(page.locator('#booking-title')).toBeVisible()
    }
  })
}
