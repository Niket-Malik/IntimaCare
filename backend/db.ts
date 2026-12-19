import {withGooglePrivacy} from '../shared/google-privacy'
import { clinicSchema } from '../shared/validation'
import { approvedLegacyTerms } from '../shared/terms'
import { initialClinic } from '../shared/clinic'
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
  const legal=withGooglePrivacy(approvedLegacyTerms(stored.legal??initialClinic.legal))
  const services=legacy?[...stored.services.map((service:object)=>({...service,category:'men'})),...suggestedServices]:stored.services??initialClinic.services
  return {settings:clinicSchema.parse({...initialClinic,primaryContact:undefined,...stored,doctorProfiles,services,legal,...(legacy?{why:consultationWhy}:{})}),revision:row.updated_at}
}
export async function clinic(d: D1Database) {
  return (await clinicSnapshot(d)).settings
}
export const sameClinicRevision='COALESCE((SELECT updated_at FROM content WHERE id=1),0)=?'
export const audit = (d:D1Database,actor:string,action:string,subject:string|null=null) =>
  db(d,'INSERT INTO audit(actor,action,subject,created_at) VALUES(?,?,?,?)',actor,action,subject,Date.now())
