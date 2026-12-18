import { expect,test } from '@playwright/test'
import { initialServices } from '../../shared/clinic'

for(const [width,height] of [[390,844],[1366,768]]){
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
        await expect(page.locator('meta[name=description]')).toHaveAttribute('content',new RegExp(initialServices[0].title[lang].split(' (')[0]))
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
      }
      await page.locator('.service-card').last().getByRole('link').click()
      await expect(page).toHaveURL('/'+lang+'/book')
      await expect(page.locator('#booking-title')).toBeVisible()
    }
  })
}
