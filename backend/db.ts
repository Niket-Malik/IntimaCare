import {withGooglePrivacy} from '../shared/google-privacy'
import { clinicSchema, type Clinic } from '../shared/validation'
import { approvedLegacyTerms } from '../shared/terms'
import { initialClinic, pair } from '../shared/clinic'
import { consultationWhy, suggestedServices } from '../shared/service-categories'
export type Env = {
  DB: D1Database; ASSETS: Fetcher; LOCAL_DEV?: string; PUBLIC_ORIGIN?: string; INDEX_PUBLIC?: string; GATEWAY_ONLY?: string; BOOKING_ENABLED?: string;
  TURNSTILE_SECRET?: string; TURNSTILE_SITE_KEY?: string; BOOTSTRAP_KEY?: string;
  GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string;
  TOTP_KEY?: string; PASSWORD_PEPPER?: string; GOOGLE_VERIFICATION?: string; VAPID_PUBLIC?:string; VAPID_PRIVATE?:string; VAPID_SUBJECT?:string
}
export const db = (d: D1Database, sql: string, ...values: unknown[]) => d.prepare(sql).bind(...values)
export async function doctorConfigured(d:D1Database){
  return (await db(d,"SELECT 1 FROM users WHERE role='doctor'").first())!==null
}
// Adapt legacy brand text at read time, without writing clinic or clinical records.
const rebrand=(text:string)=>text.replace(/\bIntimaCare\b/g,'IntimaYucare').replaceAll('इंटिमाकेयर','IntimaYucare')
const brandPair=(value:{en:string;hi:string})=>pair(rebrand(value.en),rebrand(value.hi))
const brandEntry=(entry:Clinic['legal'][number])=>({...entry,title:brandPair(entry.title),detail:brandPair(entry.detail)})
export async function clinicSnapshot(d: D1Database) {
  const row=await db(d,'SELECT data,updated_at FROM content WHERE id=1').first<{data:string;updated_at:number}>()
  if(!row)return {settings:initialClinic,revision:0}
  const stored=JSON.parse(row.data)
  // Older settings store one doctor at the root. Keep the existing profile in the first slot.
  const [first,second]=initialClinic.doctorProfiles
  const doctorProfiles=stored.doctorProfiles===undefined?[{
    name:stored.doctor??first.name, photo:stored.photo??first.photo,
    qualifications:stored.qualifications??first.qualifications, experience:stored.experience??first.experience,
    specialty:stored.specialty??first.specialty, biography:stored.biography??first.biography,
    registration:stored.registration??first.registration, approach:stored.approach??first.approach,
    achievements:stored.achievements??first.achievements,
  },second]:stored.doctorProfiles
  // Upgrade the old JSON catalog in memory; persist through the existing validated editor.
  // Existing titles/descriptions remain intact. Categorized catalogs are never reseeded.
  const legacy=Array.isArray(stored.services)&&stored.services.every((service:{category?:string})=>service.category===undefined)
  const legal=withGooglePrivacy(approvedLegacyTerms(stored.legal??initialClinic.legal).map(brandEntry))
  const services=legacy?[...stored.services.map((service:object)=>({...service,category:'men'})),...suggestedServices]:stored.services??initialClinic.services
  const settings=clinicSchema.parse({...initialClinic,primaryContact:undefined,...stored,doctorProfiles,services,legal,...(legacy?{why:consultationWhy}:{})})
  for(const key of ['clinicName','hero','intro','why','notice','seo'] as const)settings[key]=brandPair(settings[key])
  settings.faq=settings.faq.map(brandEntry)
  for(const profile of settings.doctorProfiles){
    profile.biography=brandPair(profile.biography)
    profile.approach=brandPair(profile.approach)
    profile.achievements=brandPair(profile.achievements)
  }
  settings.services=settings.services.map(service=>({...service,title:brandPair(service.title),short:brandPair(service.short),detail:brandPair(service.detail)}))
  const oldHero=pair('Rooted in Nature. Focused on You.','प्रकृति से जुड़ाव, आपके स्वास्थ्य की देखभाल।')
  const oldIntro=pair('A welcoming Ayurvedic clinic. Explore our services and request a consultation at a time that works for you.','हमारे आयुर्वेदिक क्लिनिक की सेवाएँ जानें और अपनी सुविधा के समय पर परामर्श का अनुरोध करें।')
  for(const lang of ['en','hi'] as const){
    if(settings.hero[lang]===oldHero[lang])settings.hero[lang]=initialClinic.hero[lang]
    if(settings.intro[lang]===oldIntro[lang])settings.intro[lang]=initialClinic.intro[lang]
  }
  return {settings,revision:row.updated_at}
}
export async function clinic(d: D1Database) {
  return (await clinicSnapshot(d)).settings
}
export const sameClinicRevision='COALESCE((SELECT updated_at FROM content WHERE id=1),0)=?'
export const audit = (d:D1Database,actor:string,action:string,subject:string|null=null) =>
  db(d,'INSERT INTO audit(actor,action,subject,created_at) VALUES(?,?,?,?)',actor,action,subject,Date.now())
