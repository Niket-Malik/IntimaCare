import {describe,it,expect} from 'vitest'
import {clinicSnapshot} from '../../backend/db'
import {initialClinic,initialServices} from '../../shared/clinic'
import {clinicSchema,clinicContentSchema,serviceSchema,canAddService} from '../../shared/validation'
import {consultationWhy,serviceCategories,servicesPerCategory,servicesTotal} from '../../shared/service-categories'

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
    expect(clinicSchema.safeParse({...initialClinic,services:Array.from({length:servicesTotal+1},()=>initialServices[0])}).success).toBe(false)
  })
})


describe('adding bilingual services',()=>{
  it('enables all categories at the initial twelve services and enforces independent category limits',()=>{
    for(const category of serviceCategories){
      expect(canAddService(initialClinic.services,category)).toBe(true)
      const entry=initialClinic.services.find(item=>item.category===category)!
      const capped=[...initialClinic.services.filter(item=>item.category!==category),...Array.from({length:servicesPerCategory},()=>entry)]
      expect(clinicContentSchema.safeParse({...initialClinic,services:capped}).success).toBe(true)
      expect(canAddService(capped,category)).toBe(false)
      expect(canAddService(capped,serviceCategories.find(key=>key!==category)!)).toBe(true)
      expect(clinicContentSchema.safeParse({...initialClinic,services:[...capped,entry]}).success).toBe(false)
    }
  })
  it('requires trimmed English/Hindi titles and summaries before another entry or save',()=>{
    for(const category of serviceCategories)for(const field of ['title','short'] as const)for(const lang of ['en','hi'] as const){
      for(const value of ['', '   ', 'x'.repeat(4001)]){
        const entry=structuredClone(initialClinic.services.find(item=>item.category===category)!)
        entry[field][lang]=value
        const settings={...initialClinic,services:[...initialClinic.services,entry]}
        expect(serviceSchema.safeParse(entry).success).toBe(false)
        expect(canAddService(settings.services,category)).toBe(false)
        expect(clinicContentSchema.safeParse(settings).success).toBe(false)
      }
    }
    expect(clinicContentSchema.safeParse(initialClinic).success).toBe(true)
    expect(serviceSchema.safeParse({...initialServices[0],detail:{en:'',hi:''}}).success).toBe(true)
  })
  it('reads incomplete legacy entries without deleting them but rejects incomplete writes',()=>{
    const legacy={...initialClinic,services:[{...initialServices[0],title:{en:'Existing',hi:''}}]}
    expect(clinicSchema.parse(legacy).services).toEqual(legacy.services)
    expect(clinicContentSchema.safeParse(legacy).success).toBe(false)
  })
})
