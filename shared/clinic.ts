import {googlePrivacy} from './google-privacy'
import type { Clinic, DoctorProfile } from './validation'
import { approvedTerms } from './terms'
import { consultationWhy, suggestedServices } from './service-categories'
export type { Clinic, DoctorProfile } from './validation'

export type Lang = 'en' | 'hi'
export const pair = (en: string, hi: string) => ({ en, hi })
const blankDoctor=():DoctorProfile=>({
  name:pair('',''),qualifications:pair('',''),registration:pair('',''),experience:pair('',''),
  specialty:pair('',''),biography:pair('',''),approach:pair('',''),achievements:pair('',''),photo:'',
})
export const initialServices:Clinic['services']=[
  {
    category:'men',
    title:pair('Erection Concerns (ED)','स्तंभन संबंधी समस्या (ED)'),
    short:pair('Confidential consultation for erection-related concerns and appropriate medical guidance.','स्तंभन संबंधी समस्याओं पर गोपनीय परामर्श और उचित चिकित्सा मार्गदर्शन।'),
    detail:pair('',''),
  },
  {
    category:'men',
    title:pair('Early Ejaculation (PE)','शीघ्रपतन (PE)'),
    short:pair('Private consultation to discuss early ejaculation concerns and suitable care options.','शीघ्रपतन से जुड़ी चिंताओं और देखभाल के उपयुक्त विकल्पों पर निजी परामर्श।'),
    detail:pair('',''),
  },
  {
    category:'men',
    title:pair('Low Sexual Stamina','कम यौन सहनशक्ति'),
    short:pair('Personalized consultation to discuss sexual health concerns and overall well-being.','यौन स्वास्थ्य से जुड़ी चिंताओं और समग्र सेहत पर व्यक्तिगत परामर्श।'),
    detail:pair('',''),
  },
  {
    category:'men',
    title:pair('Low Sperm Count','शुक्राणुओं की कम संख्या'),
    short:pair('Medical consultation for concerns related to sperm count and reproductive health.','शुक्राणुओं की संख्या और प्रजनन स्वास्थ्य से जुड़ी चिंताओं पर चिकित्सा परामर्श।'),
    detail:pair('',''),
  },
]
export const initialClinic: Clinic = {
  clinicName: pair('IntimaYucare','IntimaYucare'),
  doctorProfiles:[blankDoctor(),blankDoctor()],
  address: pair('Address pending clinic verification','क्लिनिक का पता पुष्टि के बाद उपलब्ध होगा'), city: pair('',''),
  phone: '', whatsapp: '', primaryContact: '', secondaryContact: '', email: '', fee: null,
  hero: pair('Ayurvedic consultations for sexual and reproductive health','यौन और प्रजनन स्वास्थ्य पर आयुर्वेदिक परामर्श'),
  intro: pair('Explore consultation options for men, women and couples. Choose English or Hindi and request an appointment online.','पुरुषों, महिलाओं और दंपतियों के लिए परामर्श के विकल्प जानें। हिन्दी या अंग्रेज़ी में ऑनलाइन अपॉइंटमेंट का अनुरोध करें।'),
  why: consultationWhy,
  notice: pair('Demo clinic. Hours are sample data. Use test information only.','यह डेमो क्लिनिक है। समय उदाहरण के लिए है। केवल परीक्षण की जानकारी दें।'),
  seo: pair('Explore IntimaYucare’s Ayurvedic consultation services for men, women and couples, and request an appointment online.','पुरुषों, महिलाओं और दंपतियों के लिए IntimaYucare की आयुर्वेदिक परामर्श सेवाएँ जानें और ऑनलाइन अपॉइंटमेंट का अनुरोध करें।'),
  duration: 30, cancelHours: 2,
  schedule: [1,2,3,4,5,6].map(day => ({day,open:540,close:1080,from:600,to:1020,breaks:[[780,840]]})),
  holidays: [],
  services: [...initialServices,...suggestedServices],
  faq: [
    {title:pair('How do I request an appointment?','अपॉइंटमेंट का अनुरोध कैसे करूँ?'),detail:pair('Choose Book appointment, add contact details, and pick a preferred date and time. The clinic reviews your request.','अपॉइंटमेंट बुक करें चुनें, संपर्क जानकारी और पसंद की तारीख व समय भरें। क्लिनिक अनुरोध देखेगा।')},
    {title:pair('Where can I see hours and fees?','समय और शुल्क कहाँ देखें?'),detail:pair('Open Clinic hours from the main menu. The booking form also shows the fee before you submit.','मुख्य मेनू से क्लिनिक का समय खोलें। भेजने से पहले फ़ॉर्म में भी शुल्क दिखता है।')},
    {title:pair('How do I cancel a request?','अनुरोध कैसे रद्द करूँ?'),detail:pair('Open your appointment history or the private link you saved. Contact the clinic if online cancellation is closed.','अपना अपॉइंटमेंट इतिहास या सहेजा हुआ निजी लिंक खोलें। ऑनलाइन रद्द करने का समय निकल चुका हो तो क्लिनिक से संपर्क करें।')},
    {title:pair('How do I contact the clinic?','क्लिनिक से कैसे संपर्क करूँ?'),detail:pair('Use the contact page for the clinic’s current contact details.','क्लिनिक की मौजूदा संपर्क जानकारी के लिए संपर्क पेज खोलें।')},
    {title:pair('How do I change language or get help?','भाषा कैसे बदलूँ या मदद कैसे लूँ?'),detail:pair('Use the English and हिन्दी links at the top. Use Help for the guided tour and display options.','ऊपर English और हिन्दी लिंक इस्तेमाल करें। वेबसाइट गाइड और स्क्रीन सेटिंग के लिए मदद खोलें।')}
  ],
  legal:[
    {title:pair('Privacy policy','गोपनीयता नीति'),detail:pair('Draft for clinic review. We use your name and contact details to manage your appointment request. Ask the clinic about retention, correction and deletion.\n\n'+googlePrivacy.en,'क्लिनिक की समीक्षा के लिए मसौदा। आपका नाम और संपर्क जानकारी अपॉइंटमेंट अनुरोध सँभालने के लिए इस्तेमाल होती है। जानकारी रखने, सुधारने या हटाने के बारे में क्लिनिक से पूछें।\n\n'+googlePrivacy.hi)},
    {title:pair('Terms of use','उपयोग की शर्तें'),detail:approvedTerms},
    {title:pair('Patient data consent','मरीज़ की जानकारी के लिए सहमति'),detail:pair('Draft for clinic review. By consenting, you let the clinic use your contact information to review and manage your request.','क्लिनिक की समीक्षा के लिए मसौदा। सहमति देकर आप अनुरोध सँभालने के लिए क्लिनिक को अपनी संपर्क जानकारी इस्तेमाल करने देते हैं।')},
    {title:pair('Medical disclaimer','चिकित्सा अस्वीकरण'),detail:pair('Draft for clinic review. Consult a qualified healthcare professional for medical advice.','क्लिनिक की समीक्षा के लिए मसौदा। चिकित्सा सलाह के लिए योग्य स्वास्थ्य विशेषज्ञ से बात करें।')},
    {title:pair('Emergency notice','आपातकालीन सूचना'),detail:pair('This appointment website is not an emergency service. In an emergency, contact local emergency services.','यह अपॉइंटमेंट वेबसाइट आपातकालीन सेवा नहीं है। आपात स्थिति में स्थानीय आपातकालीन सेवा से संपर्क करें।')}
  ],
  consentVersion: 'draft-1'
}
export function clinicNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now)
  const p = Object.fromEntries(parts.map(x=>[x.type,x.value]))
  return {date: p.year+'-'+p.month+'-'+p.day, minute: Number(p.hour)*60+Number(p.minute)}
}
export function options(clinic: Clinic, date: string, now = new Date()) {
  const local = clinicNow(now)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date || date < local.date || clinic.holidays.some(h => h.date === date)) return []
  const day = clinic.schedule.find(d => d.day === new Date(date+'T00:00:00Z').getUTCDay())
  if (!day) return []
  const times = []
  for(let at=day.from;at+clinic.duration<=day.to;at+=clinic.duration) {
    if ((date!==local.date || at>local.minute) && !day.breaks.some(([a,b])=>at<b && at+clinic.duration>a)) times.push(at)
  }
  return times
}
export const hhmm = (n: number) => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export function canCancel(appointment: {date:string;start:number;state:string}, hours:number, now=Date.now()) {
  const scheduled = Date.parse(appointment.date+'T00:00:00+05:30') + appointment.start*60_000
  return ['pending','accepted'].includes(appointment.state) && scheduled > now && scheduled - now >= hours*3_600_000
}
export const publicRoutes = ['', 'doctor', 'services', 'hours', 'contact', 'faq', 'privacy'] as const
export type PublicRoute = typeof publicRoutes[number]
export type Viewer = {role:'doctor'|'patient';name:string}
export type Bootstrap = {lang:Lang;page:string;clinic:Clinic;siteKey?:string;pushKey?:string}
export type Appointment = {id:string;name:string;mobile:string;email:string|null;date:string;start:number;end:number;state:'pending'|'accepted'|'declined'|'cancelled'|'completed';final_status_at?:number|null;completed_at?:number|null;legal_hold?:number;unresolved_issue?:number;fee:string;created_at:number;updated_at:number}
