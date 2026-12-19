import {describe,it,expect} from 'vitest'
import {clinicSnapshot} from '../../backend/db'
import {initialClinic,initialServices} from '../../shared/clinic'
import {clinicSchema} from '../../shared/validation'
import {consultationWhy} from '../../shared/service-categories'

const snapshot=(data:unknown)=>clinicSnapshot({prepare:()=>({bind:()=>({first:async()=>({data:JSON.stringify(data),updated_at:123})})})} as unknown as D1Database)
describe('categorized clinic content compatibility',()=>{
  it('preserves saved Men content and unrelated settings when reading legacy JSON',async()=>{
    const services=initialServices.map(({category,...service})=>service)
    services[0].short.en='Existing doctor-edited description'
    const stored={...initialClinic,services,why:{en:'Old copy',hi:'पुराना पाठ'}}
    const {settings,revision}=await snapshot(stored)
    expect(revision).toBe(123)
    expect(settings.services.filter(s=>s.category==='men').map(({category,...service})=>service)).toEqual(services)
    expect(['men','women','couples'].map(c=>settings.services.filter(s=>s.category===c).length)).toEqual([4,4,4])
    expect(settings.why).toEqual(consultationWhy)
    for(const field of ['doctorProfiles','schedule','fee','primaryContact','consentVersion'] as const)expect(settings[field]).toEqual(initialClinic[field])
  })
  it('keeps categorized edits/removals stable and validates categories',async()=>{
    const saved=structuredClone(initialClinic)
    saved.services=saved.services.filter(s=>s.category!=='women')
    saved.services[4].short.hi='डॉक्टर का संशोधित विवरण'
    saved.why={en:'Reviewed copy',hi:'समीक्षित पाठ'}
    expect((await snapshot(saved)).settings).toEqual(saved)
    expect(clinicSchema.safeParse({...initialClinic,services:[{...initialServices[0],category:'other'}]}).success).toBe(false)
    expect(clinicSchema.safeParse({...initialClinic,services:[...initialClinic.services,initialServices[0]]}).success).toBe(false)
  })
})
