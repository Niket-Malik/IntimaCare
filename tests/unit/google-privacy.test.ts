import {describe,it,expect,vi} from 'vitest'
import {googlePrivacy,withGooglePrivacy} from '../../shared/google-privacy'
import {initialClinic} from '../../shared/clinic'
import {clinicSnapshot} from '../../backend/db'
import {clinicSchema} from '../../shared/validation'
describe('approved Google privacy disclosure without database writes',()=>{
  it('preserves existing policy, other legal content, consent version and stored revision',async()=>{
    const stored=structuredClone(initialClinic)
    stored.legal[0].detail={en:'Existing approved clinic policy.',hi:'क्लिनिक की मौजूदा स्वीकृत नीति।'}
    const original=JSON.stringify(stored)
    const prepare=vi.fn(()=>({bind:()=>({first:async()=>({data:original,updated_at:81})})}))
    const result=await clinicSnapshot({prepare} as unknown as D1Database)
    for(const lang of ['en','hi'] as const)expect(result.settings.legal[0].detail[lang]).toBe(stored.legal[0].detail[lang]+'\n\n'+googlePrivacy[lang])
    expect(result.settings.legal.slice(1)).toEqual(stored.legal.slice(1))
    expect(result.settings.consentVersion).toBe(stored.consentVersion)
    expect(result.revision).toBe(81)
    expect(prepare).toHaveBeenCalledExactlyOnceWith('SELECT data,updated_at FROM content WHERE id=1')
    expect(JSON.stringify(stored)).toBe(original)
    expect(withGooglePrivacy(result.settings.legal)).toEqual(result.settings.legal)
  })
  it('rebrands legacy public content without duplicating the existing Google disclosure or changing clinic records',async()=>{
    const stored=structuredClone(initialClinic)
    stored.clinicName={en:'IntimaCare',hi:'इंटिमाकेयर'}
    stored.legal[0].detail.en=stored.legal[0].detail.en.replaceAll('IntimaYucare','IntimaCare')
    stored.legal[0].detail.hi=stored.legal[0].detail.hi.replaceAll('IntimaYucare','इंटिमाकेयर')
    stored.doctorProfiles[0].name={en:'Sample doctor',hi:'नमूना डॉक्टर'}
    stored.doctorProfiles[0].biography={en:'Sample doctor at IntimaCare.',hi:'IntimaCare के नमूना डॉक्टर।'}
    const original=JSON.stringify(stored)
    const prepare=vi.fn(()=>({bind:()=>({first:async()=>({data:original,updated_at:81})})}))
    const {settings,revision}=await clinicSnapshot({prepare} as unknown as D1Database)
    expect(settings.clinicName).toEqual(initialClinic.clinicName)
    expect(settings.legal).toEqual(initialClinic.legal)
    expect(settings.doctorProfiles[0]).toEqual({...stored.doctorProfiles[0],biography:{en:'Sample doctor at IntimaYucare.',hi:'IntimaYucare के नमूना डॉक्टर।'}})
    expect(settings.doctorProfiles[1]).toEqual(stored.doctorProfiles[1])
    expect(settings.services).toEqual(stored.services)
    expect(settings.schedule).toEqual(stored.schedule)
    expect(revision).toBe(81)
    expect(prepare).toHaveBeenCalledExactlyOnceWith('SELECT data,updated_at FROM content WHERE id=1')
    expect(JSON.stringify(stored)).toBe(original)
  })
  it('fits the bilingual editor and makes no fixed backup-expiry promise',()=>{
    expect(clinicSchema.safeParse(initialClinic).success).toBe(true)
    for(const lang of ['en','hi'] as const)expect(initialClinic.legal[0].detail[lang].length).toBeLessThanOrEqual(4000)
    expect(googlePrivacy.en).toContain('no fixed backup-expiry period')
    expect(googlePrivacy.en).toContain('not a claim of automatic expiry')
  })
})
