import { z } from 'zod'
import { serviceCategories } from './service-categories'

const bilingual = z.object({ en: z.string().trim().max(4000), hi: z.string().trim().max(4000) })
const doctorProfile = z.object({
  name:bilingual, qualifications:bilingual, registration:bilingual, experience:bilingual,
  specialty:bilingual, biography:bilingual, approach:bilingual, achievements:bilingual,
  photo:z.union([z.literal(''),z.url({protocol:/^https$/})]).refine(value=>value.length<=450),
})
export type DoctorProfile = z.infer<typeof doctorProfile>
const dateValue = z.iso.date()
export const mobile = z.string().trim().regex(/^(?:\+91)?[6-9]\d{9}$/).transform(v => v.slice(-10))
export const email = z.email().max(254).transform(v => v.toLowerCase())
export const name = z.string().trim().min(2).max(100)
export const password = z.string().min(12).max(128)
const internationalPhone = /^\+[1-9]\d{7,14}$/
const contactNumber = z.string().trim().max(40)
  .transform(value=>value.startsWith('+')?value.replace(/[ -]/g,''):value)
  .refine(value=>value===''||internationalPhone.test(value))
export const tick = z.number().int().min(0).max(1440)
export const scheduleDay = z.object({
  day: z.number().int().min(0).max(6), open: tick, close: tick, from: tick, to: tick,
  breaks: z.array(z.tuple([tick,tick])).max(8)
}).refine(v => v.open <= v.from && v.from < v.to && v.to <= v.close &&
  v.breaks.every(([a,b]) => v.open <= a && a < b && b <= v.close))
export const clinicSchema = z.object({
  clinicName: bilingual, doctorProfiles:z.tuple([doctorProfile,doctorProfile]),
  address: bilingual, city: bilingual, hero: bilingual, intro: bilingual, why: bilingual, notice: bilingual,
  seo: bilingual,
  phone: z.string().regex(/^(?:\+?[0-9]{10,15})?$/),
  whatsapp: z.string().regex(/^(?:[0-9]{10,15})?$/),
  primaryContact: contactNumber.optional(), secondaryContact: contactNumber.default(''),
  email: z.union([z.literal(''),email]), fee: z.number().int().min(0).max(100000).nullable(),
  duration: z.number().int().min(5).max(120),
  cancelHours: z.number().int().min(0).max(168),
  schedule: z.array(scheduleDay).max(7).refine(days => new Set(days.map(d => d.day)).size === days.length),
  holidays: z.array(z.object({date:dateValue,label:bilingual})).max(100),
  services: z.array(z.object({category:z.enum(serviceCategories).default('men'),title:bilingual,short:bilingual,detail:bilingual})).max(12),
  faq: z.array(z.object({title:bilingual,detail:bilingual})).max(25),
  legal: z.array(z.object({title:bilingual,detail:bilingual})).length(5),
  consentVersion: z.string().trim().min(1).max(40)
}).transform(settings=>({
  ...settings,
  primaryContact:settings.primaryContact??(internationalPhone.test(settings.phone)?settings.phone:''),
}))
export type Clinic = z.infer<typeof clinicSchema>

export const bookingSchema = z.object({
  name,mobile,email:z.union([z.literal(''),email]),date:dateValue,start:tick,
  consent:z.literal(true),version:z.string().max(40),
  key:z.string().regex(/^[\da-f]{64}$/), proof:z.string().regex(/^[\da-f]{64}$/),
  turnstile:z.string().max(2048).optional()
})
