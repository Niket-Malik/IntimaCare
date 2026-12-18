import { clinicSchema } from '../../shared/validation'
import { describe,expect,it } from 'vitest'
import { canCancel, clinicNow, initialClinic, options, pair } from '../../shared/clinic'
import { base32, decode32, hashPassword, totp, verifyPassword } from '../../backend/security'
import { csv } from '../../backend/api'

describe('clinic rules',()=>{
  const now=new Date('2026-12-18T04:45:00Z')
  it('uses the clinic day and local minutes',()=>{
    expect(clinicNow(now)).toEqual({date:'2026-12-18',minute:615})
    expect(clinicNow(new Date('2026-12-18T19:15:00Z')).date).toBe('2026-12-19')
  })
  it('filters past dates, current times, breaks and holidays',()=>{
    expect(options(initialClinic,'2026-12-17',now)).toEqual([])
    const times=options(initialClinic,'2026-12-18',now)
    expect(times[0]).toBe(630)
    expect(times).not.toContain(780)
    expect(times).toContain(840)
    expect(options({...initialClinic,holidays:[{date:'2026-12-18',label:pair('Leave','छुट्टी')}]},'2026-12-18',now)).toEqual([])
    expect(options(initialClinic,'2026-12-20',now)).toEqual([])
  })
  it('checks cancellation against Kolkata wall time',()=>{
    const appointment={date:'2026-12-18',start:720,state:'pending'}
    expect(canCancel(appointment,2,+now)).toBe(false)
    expect(canCancel(appointment,1,+now)).toBe(true)
    expect(canCancel({...appointment,state:'cancelled'},1,+now)).toBe(false)
  })
  it('rejects duplicate weekdays and malformed photos',()=>{
    expect(clinicSchema.safeParse({...initialClinic,schedule:[initialClinic.schedule[0],initialClinic.schedule[0]]}).success).toBe(false)
    const [first,second]=initialClinic.doctorProfiles
    expect(clinicSchema.safeParse({...initialClinic,doctorProfiles:[first,{...second,photo:'javascript:alert(1)'}]}).success).toBe(false)
  })
  it('requires exactly two public doctor profiles',()=>{
    const [first,second]=initialClinic.doctorProfiles
    expect(clinicSchema.safeParse({...initialClinic,doctorProfiles:[first]}).success).toBe(false)
    expect(clinicSchema.safeParse({...initialClinic,doctorProfiles:[first,second,first]}).success).toBe(false)
    expect(clinicSchema.safeParse(initialClinic).success).toBe(true)
  })
  it('validates and normalizes two optional international contact numbers',()=>{
    const settings=clinicSchema.parse({...initialClinic,primaryContact:'+1 202-555-0101',secondaryContact:' '})
    expect(settings.primaryContact).toBe('+12025550101')
    expect(settings.secondaryContact).toBe('')
    for(const number of ['2025550101','+0123456789','+1234567','+1234567890123456','+12025550101 x3','-']){
      expect(clinicSchema.safeParse({...initialClinic,secondaryContact:number}).success).toBe(false)
    }
  })
  it('loads old settings and respects explicitly cleared contact cards',()=>{
    const legacy:Partial<typeof initialClinic>={...initialClinic,phone:'+12025550101'}
    delete legacy.primaryContact
    delete legacy.secondaryContact
    expect(clinicSchema.parse(legacy)).toMatchObject({primaryContact:'+12025550101',secondaryContact:''})
    expect(clinicSchema.parse({...legacy,phone:'2025550101'}).primaryContact).toBe('')
    expect(clinicSchema.parse({...legacy,primaryContact:''}).primaryContact).toBe('')
  })
})
describe('security helpers',()=>{
  it('verifies the RFC 6238 SHA-1 vector reduced to six digits',async()=>{
    const source=new TextEncoder().encode('12345678901234567890')
    expect(decode32(base32(source))).toEqual(source)
    expect(await totp(base32(source),1)).toBe('287082')
  })
  it('salts passwords and handles invalid credentials',async()=>{
    const password='dummy-random-password'
    const first=await hashPassword(password)
    expect(first).not.toBe(await hashPassword(password))
    expect(await verifyPassword(password,first)).toBe(true)
    expect(await verifyPassword('incorrect',first)).toBe(false)
    expect(await verifyPassword(password)).toBe(false)
  })
  it('neutralizes formula cells and escapes CSV quotes',()=>{
    expect(csv('  =SUM(1,2)')).toBe('"\'  =SUM(1,2)"')
    expect(csv('+919999999999')).toBe('"\'+919999999999"')
    expect(csv('A "demo"')).toBe('"A ""demo"""')
  })
})
