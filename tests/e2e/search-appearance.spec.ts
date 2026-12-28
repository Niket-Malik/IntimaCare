import {test,expect} from '@playwright/test'
import {tr} from '../../frontend/src/words'

for(const lang of ['en','hi'] as const)for(const width of [360,768,1366]){
  test(`search appearance ${lang} at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900})
    await page.goto('/'+lang)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',tr(lang,'homeSeo'))
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content',tr(lang,'homeSeo'))
    const siteOrigin=new URL(page.url()).origin
    const schemas=(await page.locator('script[type="application/ld+json"]').allTextContents()).map(value=>JSON.parse(value))
    const websites=schemas.filter(schema=>schema['@type']==='WebSite')
    expect(websites).toHaveLength(1)
    expect(websites[0]).toMatchObject({name:'IntimaYucare',url:siteOrigin+'/',alternateName:new URL(siteOrigin).hostname,publisher:{'@id':siteOrigin+'/#organization'}})
    const organization=schemas.find(schema=>schema['@id']===siteOrigin+'/#organization')
    expect(organization).toMatchObject({name:'IntimaYucare',url:siteOrigin+'/',logo:siteOrigin+'/icon-512.png'})
    expect(['Organization','MedicalClinic']).toContain(organization['@type'])
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',siteOrigin+'/'+lang)
    const hours=page.locator('section[data-nosnippet]')
    await expect(hours).toHaveCount(1)
    await expect(hours.getByRole('heading',{name:tr(lang,'hours'),exact:true})).toBeVisible()
    await expect(hours.locator('.times > div')).toHaveCount(7)
    await expect(hours.locator('.times')).toContainText('10:00')
    for(const size of [192,512]){
      await expect(page.locator(`link[rel="icon"][sizes="${size}x${size}"]`)).toHaveAttribute('href',`/icon-${size}.png?v=2`)
      const icon=await page.request.get(`/icon-${size}.png?v=2`)
      expect(icon.status()).toBe(200)
      expect(icon.headers()['content-type']).toContain('image/png')
      const bytes=await icon.body()
      expect(bytes.readUInt32BE(16)).toBe(size)
      expect(bytes.readUInt32BE(20)).toBe(size)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    await page.goto('/'+lang+'/hours')
    await expect(page.locator('[data-nosnippet]')).toHaveCount(0)
    await expect(page.locator('.times > div')).toHaveCount(7)
    await expect(page.locator('.times')).toBeVisible()
  })
}
