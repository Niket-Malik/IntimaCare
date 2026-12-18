import { expect,test,request } from '@playwright/test'
import { googleCallback, signInGoogle, type GoogleIdentity } from './google-fixture'
import { publicRoutes } from '../../shared/clinic'

const baseURL='http://127.0.0.1:8792'
const person={sub:'test-browser-patient',email:'browser@example.test',name:'Google Browser Patient'}
test('Google button signs in a patient in Hindi on mobile',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.route('https://accounts.google.com/o/oauth2/v2/auth?*',async route=>{
    const callback=googleCallback(route.request().url(),person)
    await route.fulfill({status:302,headers:{location:callback.href}})
  })
  await page.goto('/hi/login')
  await expect(page.locator('header .account')).toHaveText('लॉग इन')
  await expect(page.locator('header .account')).toHaveAttribute('href','/hi/login')
  await expect(page.locator('form input[type=password]')).toHaveCount(0)
  await expect(page.locator('main form button')).toHaveCount(1)
  await expect(page.locator('main form input, main form a')).toHaveCount(0)
  const button=page.getByRole('button',{name:'Google से जारी रखें'})
  await expect(button).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await button.click()
  await expect(page).toHaveURL(/\/hi\/portal$/)
  await expect(page.getByRole('heading',{name:/Google Browser Patient/})).toBeVisible()
  await expect(page.locator('header .account')).toHaveText('Google')
  await expect(page.locator('header .account')).toHaveAttribute('href','/hi/portal')
  for(const lang of ['en','hi']){
    await page.goto('/'+lang)
    const account=page.locator('header .account')
    await expect(account).toHaveText('Google')
    for(const width of [320,390,768,1024,1366]){
      await page.setViewportSize({width,height:844})
      await expect(account).toBeVisible()
      expect((await account.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  }
  await page.goto('/hi/portal')
  await page.getByRole('button',{name:'लॉग आउट करें'}).click()
  await expect(page).toHaveURL(/\/hi$/)
  await expect(page.locator('header .account')).toHaveText('लॉग इन')
  await page.setViewportSize({width:1366,height:768})
  await page.goto('/en/login')
  await expect(page.locator('header .account')).toHaveText('Login')
  await expect(page.getByRole('button',{name:'Continue with Google'})).toBeVisible()
  await expect(page.locator('main form button')).toHaveCount(1)
  await expect(page.locator('main form input, main form a')).toHaveCount(0)
  await page.goto('/en/doctor-login')
  await expect(page.locator('input[name=password]')).toBeVisible()
})

test('public pages omit private doctor routes and both login pages carry noindex',async({page,request})=>{
  const sitemap=await (await request.get('/sitemap.xml')).text()
  for(const lang of ['en','hi']){
    for(const route of ['doctor-login','setup','dashboard'])expect(sitemap).not.toContain('/'+lang+'/'+route)
    for(const route of publicRoutes){
      const response=await request.get('/'+lang+(route?'/'+route:''))
      const html=await response.text()
      expect(html).not.toMatch(/href="\/(?:en|hi)\/(?:doctor-login|setup|dashboard)\b/)
    }
    const login=await page.goto('/'+lang+'/doctor-login')
    expect(login?.headers()['x-robots-tag']).toBe('noindex, nofollow')
    expect(login?.headers()['cache-control']).toBe('no-store')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex,nofollow')
    await expect(page.locator('input[name=password]')).toBeVisible()
  }
})

test('OAuth rejects missing browser binding, wrong state, replay and invalid ID tokens',async()=>{
  const context=await request.newContext({baseURL,extraHTTPHeaders:{Origin:baseURL}})
  const stranger=await request.newContext({baseURL})
  try{
    const response=await context.post('/api/auth/google/start',{data:{lang:'hi'}})
    expect(response.headers()['cache-control']).toBe('no-store')
    const {url}=await response.json()
    const callback=googleCallback(url,{...person,sub:'state-patient',email:'state@example.test'})
    const wrong=new URL(callback)
    wrong.searchParams.set('state','b'.repeat(64))
    expect((await context.get(wrong.href,{maxRedirects:0})).headers().location).toContain('googleFailed')
    expect((await stranger.get(callback.href,{maxRedirects:0})).headers().location).toContain('googleFailed')
    const success=await context.get(callback.href,{maxRedirects:0})
    expect(success.headers().location).toBe('/hi/portal')
    expect(success.headers()['set-cookie']).toContain('HttpOnly')
    expect(success.headers()['cache-control']).toBe('no-store')
    expect((await context.get(callback.href,{maxRedirects:0})).headers().location).toContain('googleFailed')
    await context.post('/api/logout',{data:{}})
    for(const variant of ['wrongIssuer','wrongAudience','wrongNonce','expired','unverified','wrongSignature'] as const){
      const identity:GoogleIdentity={...person,sub:'untrusted-'+variant,email:variant+'@example.test',variant}
      const invalid=await signInGoogle(context,identity)
      expect(invalid.headers().location).toContain('googleFailed')
      expect((await (await context.get('/api/me')).json()).viewer).toBeNull()
    }
  }finally{await Promise.all([context.dispose(),stranger.dispose()])}
})

test('patient menu shortcuts retain the selected section through Google sign-in',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.route('https://accounts.google.com/o/oauth2/v2/auth?*',async route=>{
    await route.fulfill({status:302,headers:{location:googleCallback(route.request().url(),{sub:'shortcut-patient',email:'shortcuts@example.test',name:'Shortcut Patient'}).href}})
  })
  for(const lang of ['en','hi'])for(const section of ['history','notifications']){
    await page.goto('/'+lang)
    await page.locator('.menu-toggle').click()
    const shortcut=page.locator('.patient-shortcuts a[href$="#'+section+'"]')
    await expect(shortcut).toHaveText(section==='history'?(lang==='en'?'Appointment History':'अपॉइंटमेंट हिस्ट्री'):(lang==='en'?'Notifications':'नोटिफिकेशन'))
    await shortcut.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp('/'+lang+'/login#'+section+'$'))
    await page.locator('.google-sign-in').click()
    await expect(page).toHaveURL(new RegExp('/'+lang+'/portal#'+section+'$'))
    await expect(page.locator('#'+section)).toBeFocused()
    await expect(page.getByText(lang==='en'?'Device notifications are optional. You can book an appointment without enabling them.':'डिवाइस नोटिफिकेशन वैकल्पिक हैं। इन्हें चालू किए बिना भी आप अपॉइंटमेंट बुक कर सकते हैं।')).toBeVisible()
    await page.goto('/'+lang)
    await expect(page.locator('header .account')).toHaveText('Shortcut')
    await page.locator('.menu-toggle').click()
    await page.locator('.patient-shortcuts a[href$="#'+section+'"] ').click()
    await expect(page).toHaveURL(new RegExp('/'+lang+'/portal#'+section+'$'))
    await expect(page.locator('#'+section)).toBeFocused()
    await page.getByRole('button',{name:lang==='en'?'Sign out':'लॉग आउट करें',exact:true}).click()
    await expect(page).toHaveURL(new RegExp('/'+lang+'$'))
  }
})
