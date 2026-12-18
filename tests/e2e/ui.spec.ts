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
    await expect(page.locator('header .account')).toHaveText(lang==='en'?'Login':'लॉग इन')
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
        await expect(account).toHaveText(lang==='en'?'Login':'लॉग इन')
        const bounds=(await account.boundingBox())!
        expect(bounds.height).toBeGreaterThanOrEqual(44)
        expect(bounds.x).toBeGreaterThanOrEqual(0)
        expect(bounds.x+bounds.width).toBeLessThanOrEqual(width)
        if(width>=768){
          const nav=page.locator('#main-menu')
          await expect(nav).toBeVisible()
          for(const link of await nav.locator('a').all()){
            const box=(await link.boundingBox())!
            expect(box.x).toBeGreaterThanOrEqual(0)
            expect(box.x+box.width).toBeLessThanOrEqual(width)
          }
        }
      }
    }
    await page.setViewportSize({width:390,height:900})
    const toggle=page.locator('.menu-toggle')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded','true')
    const links=page.locator('#mobile-menu > a')
    await expect(links).toHaveCount(7)
    for(const link of await links.all())await expect(link).toBeVisible()
    await page.locator('.mobile-drawer .icon-button').click()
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



test('mobile navigation and sticky desktop header',async({page})=>{
  for(const lang of ['en','hi'])for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:600})
    await page.goto('/'+lang)
    if(width<768){
      const links=page.locator('.mobile-nav a')
      await expect(links).toHaveCount(5)
      expect(await links.evaluateAll(items=>items.map(a=>new URL((a as HTMLAnchorElement).href).pathname))).toEqual(['','doctor','services','contact','book'].map(path=>'/'+lang+(path?'/'+path:'')))
      for(const link of await links.all())await expect(link).toBeVisible()
      await page.locator('.menu-toggle').click()
      await expect(page.locator('.mobile-drawer')).toBeVisible()
      await expect(page.locator('#mobile-menu>a[href="/'+lang+'/hours"]')).toBeVisible()
      await expect(page.locator('#mobile-menu>a[href="/'+lang+'/faq"]')).toBeVisible()
    }
    if(width>900){
      await page.evaluate(()=>window.scrollTo(0,700))
      expect(Math.abs((await page.locator('.site-header').boundingBox())!.y)).toBeLessThan(1)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('mobile drawer supports Back, focus, scrolling and vertical links',async({page})=>{
  for(const lang of ['en','hi'])for(const [width,height] of [[320,568],[360,640],[412,915],[844,390],[768,1024],[1024,600],[1440,900],[1920,1080]]){
    await page.setViewportSize({width,height})
    await page.goto('/'+lang)
    await page.locator('.menu-toggle').click()
    const drawer=page.locator('.mobile-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer.locator('.icon-button')).toBeFocused()
    expect(await page.locator('#main-menu>a').evaluateAll(links=>links.map(a=>new URL((a as HTMLAnchorElement).href).pathname))).toEqual(['','doctor','services','hours','contact','book'].map(path=>'/'+lang+(path?'/'+path:'')))
    await expect(page.locator('.header-book')).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.style.overflow)).toBe('hidden')
    const dimensions=await drawer.evaluate(node=>({width:node.clientWidth,scroll:node.scrollWidth,height:node.clientHeight}))
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width)
    expect(dimensions.height).toBeLessThanOrEqual(height)
    const boxes=await page.locator('#mobile-menu > a').evaluateAll(links=>links.map(link=>{const r=link.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}}))
    boxes.forEach((box,i)=>{expect(box.height).toBeGreaterThanOrEqual(48);if(i)expect(box.top).toBeGreaterThanOrEqual(boxes[i-1].bottom)})
    await expect(drawer.getByText(lang==='en'?'Help & accessibility':'मदद और सुगम्यता',{exact:true})).toHaveCount(0)
    await page.goBack()
    await expect(drawer).not.toBeVisible()
    await expect(page.locator('.menu-toggle')).toBeFocused()
    expect(await page.evaluate(()=>document.documentElement.style.overflow)).not.toBe('hidden')
    await page.locator('.menu-toggle').click()
    await page.keyboard.press('Escape')
    await expect(drawer).not.toBeVisible()
    await page.locator('.menu-toggle').click()
    await page.locator('#mobile-menu > a[href="/'+lang+'/hours"]').click()
    await expect(page).toHaveURL(new RegExp('/'+lang+'/hours$'))
    await expect(drawer).not.toBeVisible()
  }
})

test('phone header is a single sticky row with language controls only in the drawer',async({page})=>{
  for(const lang of ['en','hi'])for(const width of [320,360,390,412,480]){
    await page.setViewportSize({width,height:740})
    await page.goto('/'+lang)
    await page.evaluate(()=>document.fonts.ready)
    const brand=page.locator('header .brand'),account=page.locator('header .account'),toggle=page.locator('.menu-toggle')
    await expect(account).toHaveText(lang==='en'?'Login':'लॉग इन')
    await expect(page.locator('header .languages')).not.toBeVisible()
    const [b,a,m]=await Promise.all([brand.boundingBox(),account.boundingBox(),toggle.boundingBox()])
    expect(b!.x+b!.width).toBeLessThanOrEqual(a!.x)
    expect(a!.x+a!.width).toBeLessThanOrEqual(m!.x)
    expect(Math.abs(a!.y-m!.y)).toBeLessThan(2)
    expect(m!.width).toBeGreaterThanOrEqual(44)
    expect(a!.height).toBeGreaterThanOrEqual(44)
    for(const scroll of [600,300,0]){
      await page.evaluate(y=>window.scrollTo(0,y),scroll)
      expect(Math.abs((await page.locator('.site-header').boundingBox())!.y)).toBeLessThan(1)
    }
    await page.locator('#hero-book').focus()
    const header=(await page.locator('.site-header').boundingBox())!
    const booking=(await page.locator('#hero-book').boundingBox())!
    expect(booking.y).toBeGreaterThanOrEqual(header.y+header.height)
    await toggle.click()
    await expect(page.locator('.mobile-drawer .languages')).toBeVisible()
    await page.keyboard.press('Escape')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('shared header has no navigation gap when resizing across the bottom-nav breakpoint',async({page})=>{
  const widths=[1920,1600,1440,1280,1100,1024,950,901,900,850,800,769,768,767,766,740,640,480,390,360,320,767,768,800,900,1024]
  for(const lang of ['en','hi']){
    await page.goto('/'+lang)
    await page.evaluate(()=>document.fonts.ready)
    for(const width of widths){
      await page.setViewportSize({width,height:800})
      await page.evaluate(()=>scrollTo(0,350))
      const header=page.locator('.site-header'),nav=page.locator('#main-menu'),bottom=page.locator('.mobile-nav')
      expect(Math.abs((await header.boundingBox())!.y)).toBeLessThan(1)
      await expect(page.locator('header .brand')).toBeVisible()
      await expect(page.locator('header .account')).toBeVisible()
      await expect(page.locator('header .menu-toggle')).toBeVisible()
      if(width>=768){
        await expect(bottom).not.toBeVisible()
        await expect(nav).toBeVisible()
        await expect(page.locator('header .languages')).toHaveCount(0)
        const brand=(await page.locator('header .brand').boundingBox())!,actions=(await page.locator('.header-actions').boundingBox())!,navigation=(await nav.boundingBox())!
        expect(brand.x+brand.width).toBeLessThanOrEqual(actions.x)
        expect(actions.x+actions.width).toBeCloseTo((await page.locator('.header-row').boundingBox())!.x+(await page.locator('.header-row').boundingBox())!.width,0)
        if(await page.locator('.header-row').getAttribute('data-nav-row')==='first'){
          expect(navigation.x).toBeGreaterThan(brand.x+brand.width)
          expect(navigation.x+navigation.width).toBeLessThan(actions.x)
          expect(navigation.y).toBeLessThan(actions.y+actions.height)
          expect(navigation.x+navigation.width/2).toBeCloseTo((brand.x+brand.width+actions.x)/2,0)
        }else{
          expect(navigation.y).toBeGreaterThanOrEqual(Math.max(brand.y+brand.height,actions.y+actions.height))
          const links=await nav.locator('a').evaluateAll(items=>items.map(item=>item.getBoundingClientRect().toJSON()))
          const firstRow=links.filter(item=>Math.abs(item.y-links[0].y)<1)
          expect((firstRow[0].x+firstRow.at(-1)!.right)/2).toBeCloseTo(width/2,0)
        }
        if(width===1920)await expect(page.locator('.header-row')).toHaveAttribute('data-nav-row','first')
        if(width===800)await expect(page.locator('.header-row')).toHaveAttribute('data-nav-row','second')
        for(const link of await nav.locator('a').all())await expect(link).toBeVisible()
      }else{
        await expect(bottom).toBeVisible()
        await expect(nav).not.toBeVisible()
        await expect(page.locator('header .languages')).not.toBeVisible()
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth),lang+' '+width).toBeLessThanOrEqual(width)
    }
    for(const route of ['doctor','services','hours','contact','faq','privacy']){
      await page.setViewportSize({width:800,height:800})
      await page.goto('/'+lang+'/'+route)
      await expect(page.locator('#main-menu')).toBeVisible()
      await page.evaluate(()=>scrollTo(0,400))
      expect(Math.abs((await page.locator('.site-header').boundingBox())!.y)).toBeLessThan(1)
    }
  }
})
