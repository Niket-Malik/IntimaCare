import {expect,test} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {initialClinic} from '../../shared/clinic'
import {approvedTerms,privacyLinkText} from '../../shared/terms'

for(const width of [360,1366])for(const lang of ['en','hi'] as const){
  test('approved Terms preserve privacy and links '+lang+' '+width,async({page})=>{
    await page.setViewportSize({width,height:900})
    await page.addInitScript(()=>localStorage.setItem('intimacare-tour','skipped'))
    const response=await page.goto('/'+lang+'/privacy#policy-1')
    expect(response?.status()).toBe(200)
    const terms=page.locator('#policy-1'),privacy=page.locator('#policy-0')
    await expect(terms.getByRole('heading',{level:2})).toHaveText(initialClinic.legal[1].title[lang])
    const blocks=approvedTerms[lang].split('\n\n').map(block=>block.split('\n'))
    await expect(terms.getByRole('heading',{level:3})).toHaveText(blocks.map(block=>block[0]))
    await expect(terms.locator('p')).toHaveText(blocks.map(block=>block[1]))
    await expect(privacy.locator('p').first()).toHaveText(initialClinic.legal[0].detail[lang].split('\n\n')[0])
    const policyLink=terms.getByRole('link',{name:privacyLinkText[lang],exact:true})
    await expect(policyLink).toHaveAttribute('href','/'+lang+'/privacy#policy-0')
    await expect(policyLink).toHaveCSS('text-decoration-line','underline')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect((await new AxeBuilder({page}).include('#policy-1').analyze()).violations).toEqual([])
    const data=JSON.parse(await page.locator('#bootstrap').textContent()||'{}')
    expect(data.clinic.legal[1].detail[lang]).toBe(approvedTerms[lang])
    expect(data.clinic.legal[0]).toEqual(initialClinic.legal[0])
    await policyLink.click()
    await expect(page).toHaveURL('/'+lang+'/privacy#policy-0')
    await expect(privacy.getByRole('heading',{level:2})).toBeVisible()
  })
}
