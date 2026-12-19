import {expect,test} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {googlePrivacy,contactPrivacyLabel} from '../../shared/google-privacy'
import {initialClinic} from '../../shared/clinic'
for(const width of [360,1366])for(const lang of ['en','hi'] as const){
  test('Google disclosure and contact link '+lang+' '+width,async({page})=>{
    await page.setViewportSize({width,height:900})
    await page.addInitScript(()=>localStorage.setItem('intimacare-tour','skipped'))
    expect((await page.goto('/'+lang+'/privacy#policy-0'))?.status()).toBe(200)
    const policy=page.locator('#policy-0')
    const blocks=googlePrivacy[lang].split('\n\n').map(block=>block.split('\n'))
    await expect(policy.locator('h3')).toHaveText(blocks.map(block=>block[0]))
    await expect(policy.locator('p').first()).toHaveText(initialClinic.legal[0].detail[lang].split('\n\n')[0])
    for(const block of blocks)await expect(policy).toContainText(block[1])
    const contact=policy.getByRole('link',{name:contactPrivacyLabel[lang],exact:true})
    await expect(contact).toHaveAttribute('href','/'+lang+'/contact')
    expect((await new AxeBuilder({page}).include('#policy-0').analyze()).violations).toEqual([])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await contact.click()
    await expect(page).toHaveURL('/'+lang+'/contact')
  })
}
