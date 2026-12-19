import {describe,it,expect,vi} from 'vitest'
import {initialClinic} from '../../shared/clinic'
import {approvedTerms,approvedLegacyTerms} from '../../shared/terms'
import {clinicSchema} from '../../shared/validation'
import {clinicSnapshot} from '../../backend/db'

describe('approved Terms and read-only compatibility',()=>{
  it('upgrades only the known Terms sentences and preserves Privacy Policy and source data',async()=>{
    const stored=structuredClone(initialClinic)
    stored.legal[1].detail={en:'A request is subject to confirmation by the clinic.',hi:'अनुरोध की पुष्टि क्लिनिक करता है।'}
    const before=JSON.stringify(stored)
    const first=vi.fn(async()=>({data:before,updated_at:91}))
    const prepare=vi.fn(()=>({bind:()=>({first})}))
    const result=await clinicSnapshot({prepare} as unknown as D1Database)
    expect(result.settings.legal[1].detail).toEqual(approvedTerms)
    for(const index of [0,2,3,4])expect(result.settings.legal[index]).toEqual(stored.legal[index])
    expect(result.settings.consentVersion).toBe(stored.consentVersion)
    expect(result.revision).toBe(91)
    expect(prepare).toHaveBeenCalledExactlyOnceWith('SELECT data,updated_at FROM content WHERE id=1')
    expect(first).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(stored)).toBe(before)
  })
  it('handles old draft text, preserves custom language edits and is idempotent',()=>{
    const settings=structuredClone(initialClinic)
    settings.legal[1].detail={en:'Custom clinic terms stay intact.',hi:'क्लिनिक की समीक्षा के लिए मसौदा। अनुरोध की पुष्टि क्लिनिक करता है।'}
    const next=approvedLegacyTerms(settings.legal)
    expect(next[1].detail).toEqual({en:'Custom clinic terms stay intact.',hi:approvedTerms.hi})
    expect(approvedLegacyTerms(next)).toEqual(next)
    expect(approvedLegacyTerms(initialClinic.legal)).toEqual(initialClinic.legal)
    expect(clinicSchema.safeParse(initialClinic).success).toBe(true)
    expect(approvedTerms.en.length).toBeLessThanOrEqual(4000)
    expect(approvedTerms.hi.length).toBeLessThanOrEqual(4000)
  })
})
