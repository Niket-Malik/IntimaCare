import { expect,test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

const sizes=[[320,568],[360,800],[390,844],[768,1024],[1024,768],[1366,768],[1920,1080]]
for(const [width,height] of sizes)test('responsive '+width+' × '+height,async({page})=>{
  await page.setViewportSize({width,height})
  await page.addInitScript(()=>localStorage.setItem('intimacare-tour','skipped'))
  for(const lang of ['en','hi']){
    await page.goto('/'+lang)
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await expect(page.locator('#hero-book')).toBeVisible()
    await expect(page.locator('header .account')).toBeVisible()
    await expect(page.locator('header .account')).toHaveText(lang==='en'?'Login':'लॉग इन करें')
    if((width===390||width===1366)&&lang==='en'){
      await mkdir('screenshots',{recursive:true})
      await page.screenshot({path:'screenshots/home-'+(width===390?'mobile':'desktop')+'.png'})
    }
  }
  await page.goto('/en/book')
  await expect(page.locator('#booking-title')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  if(width===390||width===1366)await page.screenshot({path:'screenshots/booking-'+(width===390?'mobile':'desktop')+'.png'})
})
test('header stays usable at every text size in English and Hindi',async({page})=>{
  for(const lang of ['en','hi']){
    await page.goto('/'+lang)
    await page.evaluate(()=>document.fonts.ready)
    for(const size of ['normal','large','largest']){
      await page.getByRole('button',{name:lang==='en'?'Help & accessibility':'मदद और सुगम्यता',exact:true}).click()
      await page.getByRole('combobox',{name:lang==='en'?'Text size':'अक्षरों का आकार',exact:true}).selectOption(size)
      await page.keyboard.press('Escape')
      for(const width of [320,390,768,901,1024,1280,1366,1920]){
        await page.setViewportSize({width,height:900})
        expect(await page.evaluate(()=>document.documentElement.scrollWidth),lang+' '+size+' '+width).toBeLessThanOrEqual(width)
        const account=page.locator('header .account')
        await expect(account).toBeVisible()
        await expect(account).toHaveText(lang==='en'?'Login':'लॉग इन करें')
        const bounds=(await account.boundingBox())!
        expect(bounds.height).toBeGreaterThanOrEqual(44)
        expect(bounds.x).toBeGreaterThanOrEqual(0)
        expect(bounds.x+bounds.width).toBeLessThanOrEqual(width)
      }
    }
    await page.setViewportSize({width:390,height:900})
    const toggle=page.locator('.menu-toggle')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded','true')
    const links=page.locator('#main-menu a')
    await expect(links).toHaveCount(6)
    for(const link of await links.all())await expect(link).toBeVisible()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded','false')
  }
})

test('guest books from the interface and opens a private link',async({page})=>{
  async function checkTour(target:string){
    await page.getByRole('button',{name:'Help & accessibility'}).click()
    await page.getByRole('button',{name:'Start guided tour',exact:true}).click()
    await expect(page.locator('.driver-popover')).toBeVisible()
    await expect(page.locator(target)).toHaveClass(/driver-active-element/)
    await page.keyboard.press('Escape')
  }
  await page.goto('/en/book')
  await checkTour('#booking-name')
  await page.getByLabel('Full name').fill('UI Test Guest')
  await page.getByLabel('Mobile number').fill('9876500800')
  await page.getByRole('button',{name:'Continue'}).click()
  await checkTour('#booking-date')
  const date=new Date(Date.now()+10*86400_000)
  while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1)
  await page.getByLabel('Preferred date').fill(date.toISOString().slice(0,10))
  await page.getByRole('combobox',{name:'Preferred time',exact:true}).selectOption('630')
  await page.getByRole('button',{name:'Continue'}).click()
  await checkTour('#booking-fields')
  await page.getByRole('checkbox').check()
  await page.getByRole('button',{name:'Send appointment request'}).click()
  await expect(page.getByRole('heading',{name:'Your request was received'})).toBeVisible()
  const link=await page.getByRole('link',{name:'Open private link'}).getAttribute('href')
  expect(new URL(link!).search).toBe('')
  await page.getByRole('link',{name:'Open private link'}).click()
  await expect(page.getByText('Awaiting review')).toBeVisible()
})
test('keyboard navigation, theme, guided tour and automated accessibility',async({page})=>{
  await page.goto('/en')
  await page.getByRole('button',{name:'Skip tour'}).click()
  await page.keyboard.press('Tab')
  await page.getByRole('link',{name:'Skip to content'}).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('button',{name:'Help & accessibility'}).click()
  await page.getByRole('combobox',{name:'Color theme'}).selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.getByLabel('Color theme').selectOption('contrast')
  await page.getByRole('combobox',{name:'Text size'}).selectOption('largest')
  await expect(page.locator('html')).toHaveAttribute('data-text','largest')
  await page.getByLabel('Text size').selectOption('normal')
  await page.getByLabel('Color theme').selectOption('light')
  await page.getByRole('button',{name:'Start guided tour'}).click()
  await expect(page.locator('.driver-popover')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.driver-popover')).toHaveCount(0)
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
  expect(results.violations.map(v=>({id:v.id,targets:v.nodes.map(node=>node.target)}))).toEqual([])
})
test('offline navigation uses the fallback and never confirms a booking',async({page,context})=>{
  await page.goto('/en')
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBeTruthy()
  await context.setOffline(true)
  await page.goto('/en/book')
  await expect(page.getByRole('heading',{name:'You’re offline'})).toBeVisible()
})


