import {contactPrivacyLabel} from '../../shared/google-privacy'
import { useId, useState } from 'react'
import { privacyLinkText } from '../../shared/terms'
import { serviceCategories, type ServiceCategory } from '../../shared/service-categories'
import { Activity, ArrowRight, CalendarDays, ChevronDown, Clock3, HandHeart, Leaf, Mail, MessageCircle, Microscope, Phone, ShieldCheck, Stethoscope, Timer, UserRound } from 'lucide-react'
import { hhmm, type Bootstrap, type Clinic, type Lang } from '../../shared/clinic'
import { tr, type Word } from './words'

export const url=(lang:Lang,path='')=>'/'+lang+(path?'/'+path:'')
export const fee=(clinic:Clinic,lang:Lang)=>clinic.fee===null?tr(lang,'feeUnknown'):new Intl.NumberFormat(lang==='hi'?'hi-IN':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(clinic.fee)
const dayFormat={en:new Intl.DateTimeFormat('en',{weekday:'long',timeZone:'UTC'}),hi:new Intl.DateTimeFormat('hi',{weekday:'long',timeZone:'UTC'})}
export const labels=(day:number,lang:Lang)=>dayFormat[lang].format(new Date(Date.UTC(2026,0,4+day)))
export function Logo({lang}:{lang:Lang}){
  return <a href={url(lang)} className="brand"><span className="brand-icon"><img src="/brand-mark.svg" width="40" height="40" alt=""/></span><span>IntimaYucare</span></a>
}
export function BookLink({lang,id,label}:{lang:Lang;id?:string;label?:string}){
  return <a id={id} className="button primary" href={url(lang,'book')} aria-label={label}><CalendarDays size={19}/>{tr(lang,'book')}<ArrowRight className="button-end" size={17}/></a>
}
export const nav=['home','doctor','services','hours','contact','faq'] as const
function FAQ({data}:{data:Bootstrap}){
  return <div className="faq-list">{data.clinic.faq.map((entry,i)=><details key={i} name="faq"><summary>{entry.title[data.lang]}<ChevronDown size={18}/></summary><p>{entry.detail[data.lang]}</p></details>)}</div>
}
const serviceIcons=[ShieldCheck,Timer,Activity,Microscope]
function Services({data,full}:{data:Bootstrap;full?:boolean}){
  const {clinic,lang}=data
  const Heading=full?'h2':'h3'
  const [category,setCategory]=useState<ServiceCategory>('men')
  const id=useId()
  const services=clinic.services.filter(service=>service.category===category)
  return <div className="services-catalog">
    <div className="service-tabs" role="tablist" aria-label={tr(lang,'serviceCategories')}>
      {serviceCategories.map((key,index)=><button type="button" role="tab" key={key} id={id+'-tab-'+key}
        aria-selected={category===key} aria-controls={id+'-panel'} tabIndex={category===key?0:-1}
        onClick={()=>setCategory(key)} onKeyDown={event=>{
          const direction=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0
          if(!direction&&event.key!=='Home'&&event.key!=='End')return
          event.preventDefault()
          const next=event.key==='Home'?0:event.key==='End'?serviceCategories.length-1:(index+direction+serviceCategories.length)%serviceCategories.length
          setCategory(serviceCategories[next])
          document.getElementById(id+'-tab-'+serviceCategories[next])?.focus()
        }}>{tr(lang,key)}</button>)}
    </div>
    <div role="tabpanel" id={id+'-panel'} aria-labelledby={id+'-tab-'+category} tabIndex={0}>
    {!services.length&&<p>{tr(lang,'servicesEmpty')}</p>}
    <div className="service-grid">{services.map((service,i)=>{
    const Icon=serviceIcons[i%serviceIcons.length]
    const title=service.title[lang],short=service.short[lang],detail=service.detail[lang]
    return <article className="card service-card" id={'service-'+(category==='men'?i:category+'-'+i)} key={i} aria-labelledby={'service-title-'+i}>
      <span className="icon-tile" aria-hidden="true"><Icon size={25}/></span>
      <Heading id={'service-title-'+i}>{title}</Heading>
      <p>{short}</p>
      {full&&detail&&detail!==short&&<p>{detail}</p>}
      <a className="button outline" href={url(lang,'book')} aria-label={tr(lang,'book')+' · '+title}>{tr(lang,'book')}<ArrowRight size={16} aria-hidden="true"/></a>
    </article>
  })}</div></div></div>
}
function TermsContent({text,lang}:{text:string;lang:Lang}){
  const label=privacyLinkText[lang]
  const contact=contactPrivacyLabel[lang]
  const contactLinked=(text:string)=>text.split(contact).map((part,index)=><span key={index}>{index>0&&<a href={url(lang,'contact')}>{contact}</a>}{part}</span>)
  const linked=(content:string)=>content.split(label).map((part,index)=><span key={index}>{index>0&&<a href={url(lang,'privacy')+'#policy-0'}>{label}</a>}{contactLinked(part)}</span>)
  return <div className="stack terms-content">{text.split(/\n\n+/).map((block,index)=>{
    const boundary=block.indexOf('\n')
    return boundary<0?<p key={index}>{linked(block)}</p>:<section className="stack" key={index}><h3>{block.slice(0,boundary)}</h3><p>{linked(block.slice(boundary+1))}</p></section>
  })}</div>
}
function Doctors({data,embedded=false}:{data:Bootstrap;embedded?:boolean}){
  const {clinic,lang}=data
  const Heading=embedded?'h3':'h2'
  const fields=[['qualification','qualifications'],['registration','registration'],['experience','experience'],['specialty','specialty'],['approach','approach'],['achievement','achievements']] as const
  return <div className="doctor-profiles">
    <div className="doctor-grid">{clinic.doctorProfiles.map((profile,index)=>{
      const headingId='doctor-profile-'+(index+1)
      const label=profile.name[lang]||tr(lang,index===0?'doctorProfileOne':'doctorProfileTwo')
      const details=fields.filter(([,key])=>profile[key][lang])
      return <article className="card doctor-profile" key={headingId} aria-labelledby={headingId}>
        {profile.photo?<img className="portrait" loading="lazy" src={profile.photo} alt={label} referrerPolicy="no-referrer"/>:
          <div className="portrait portrait-empty"><UserRound size={40} aria-hidden="true"/><span>{tr(lang,'photoPending')}</span></div>}
        <Heading className="doctor-profile-name" id={headingId}>{label}</Heading>
        {(profile.biography[lang]||!profile.name[lang])&&<p>{profile.biography[lang]||tr(lang,'doctorDetailsPending')}</p>}
        {details.length>0&&<dl className="facts">{details.map(([word,key])=><div key={key}><dt>{tr(lang,word)}</dt><dd>{profile[key][lang]}</dd></div>)}</dl>}
      </article>
    })}</div>
    <BookLink lang={lang}/>
  </div>
}
function Hours({data,compact}:{data:Bootstrap;compact?:boolean}){
  const {lang,clinic}=data
  return <div className="hours-grid"><div className="card"><h3>{tr(lang,'consultations')}</h3><div className="times">
    {[1,2,3,4,5,6,0].map(i=>{const day=clinic.schedule.find(d=>d.day===i);return <div key={i}><strong>{labels(i,lang)}</strong><span>{day?hhmm(day.from)+' – '+hhmm(day.to):tr(lang,'closed')}{day&&!compact&&<small>{tr(lang,'opening')} {hhmm(day.open)} – {hhmm(day.close)}{day.breaks.length>0&&' · '+tr(lang,'breaks')+' '+day.breaks.map(([a,b])=>hhmm(a)+'–'+hhmm(b)).join(', ')}</small>}</span></div>})}
  </div></div><div className="card"><span className="icon-tile"><Clock3 size={25}/></span><h3>{tr(lang,'fee')}</h3><p className="fee">{fee(clinic,lang)}</p><h3>{tr(lang,'holidays')}</h3>{clinic.holidays.length?<ul>{clinic.holidays.map((h,i)=><li key={i}><time>{h.date}</time> {h.label[lang]}</li>)}</ul>:<p>{tr(lang,'none')}</p>}</div></div>
}
function ContactSection({data:{clinic,lang},embedded=false}:{data:Bootstrap;embedded?:boolean}){
  const t=(key:Word)=>tr(lang,key)
  const Heading=embedded?'h2':'h1'
  const CardHeading=embedded?'h3':'h2'
  const contacts=([
    ['primaryContact',clinic.primaryContact],['secondaryContact',clinic.secondaryContact],
  ] as const).filter(([,number])=>number)
  return <section className="contact-page band section">
    <div className="wrap contact-inner">
      <Heading className="contact-heading" id="contact-heading">{t('contact')}</Heading>
      {contacts.length>0?<div className="contact-numbers">
        {contacts.map(([label,number])=><article className="card contact-number-card" key={label} id={label} aria-labelledby={label+'-heading'}>
          <span className="icon-tile" aria-hidden="true"><Phone size={25}/></span>
          <CardHeading className="contact-card-heading" id={label+'-heading'}>{t(label)}</CardHeading>
          <p className="contact-number" dir="ltr">{number}</p>
          <div className="contact-actions">
            <a className="button primary" href={'tel:'+number} aria-label={t('callNow')+' · '+t(label)}><Phone size={18} aria-hidden="true"/>{t('callNow')}</a>
            <a className="button outline" href={'https://wa.me/'+number.slice(1)} rel="noreferrer" aria-label={t('whatsAppChat')+' · '+t(label)}>
              <span className="contact-chat-icon" aria-hidden="true"><MessageCircle size={21}/><Phone size={10}/></span>{t('whatsAppChat')}
            </a>
          </div>
        </article>)}
      </div>:<p className="contact-unpublished">{t('contactNumbersPending')}</p>}
      {clinic.email&&<a className="text-link contact-email" href={'mailto:'+clinic.email}><Mail size={18} aria-hidden="true"/>{clinic.email}</a>}
    </div>
  </section>
}
const quick=[['services','servicesSub',Leaf],['doctor','doctorSub',Stethoscope],['hours','hoursSub',Clock3],['contact','contactSub',Phone]] as const
function Home({data}:{data:Bootstrap}){
  const {lang,clinic}=data,t=(key:Word)=>tr(lang,key)
  const hero=clinic.hero[lang],split=lang==='en'?hero.indexOf('. '):-1
  return <>
    <section className="hero"><div className="wrap hero-inner">
      <div className="hero-copy">
        <div className="eyebrow"><Leaf size={15}/>{t('label')}</div>
        <h1>{split>=0?<>{hero.slice(0,split+1)}<br/><em>{hero.slice(split+2)}</em></>:hero}</h1>
        <p>{clinic.intro[lang]}</p>
        <div className="actions"><BookLink id="hero-book" lang={lang}/><a className="button outline" href={url(lang,'contact')}><Phone size={17}/>{t('contactClinic')}</a></div>
        <div className="hero-benefits"><span><ShieldCheck size={17}/>{t('guestBooking')}</span><span><MessageCircle size={17}/>{t('bilingual')}</span></div>
      </div>
      <div className="hero-visual"><picture><source type="image/avif" srcSet="/hero-600.avif 600w, /hero-1100.avif 1100w" sizes="(min-width: 1000px) 560px, (min-width: 768px) 45vw, 95vw"/><source srcSet="/hero-600.webp 600w, /hero-1100.webp 1100w" sizes="(min-width: 1000px) 560px, (min-width: 768px) 45vw, 95vw"/><img src="/hero-1100.webp" width="1100" height="990" alt="" fetchPriority="high"/></picture></div>
    </div></section>
    <section className="section wrap quick-section">
      <div className="section-heading"><p className="kicker"><span/> {t('visit')} <span/></p><h2>{t('visitTitle')}</h2></div>
      <div className="quick-grid">{quick.map(([route,description,Icon])=><a className="card quick-card" href={url(lang,route)} key={route}><span className="icon-tile"><Icon size={24}/></span><ArrowRight size={18} className="quick-arrow"/><h3>{t(route)}</h3><p>{t(description)}</p></a>)}</div>
    </section>
    <section className="section wrap"><div className="section-heading left"><h2>{t('services')}</h2><p>{t('servicesSub')}</p></div><Services data={data}/></section>
    <section className="band section"><div className="wrap"><h2>{t('doctor')}</h2><Doctors data={data} embedded/></div></section>
    <section className="section wrap details-grid"><article className="card"><span className="icon-tile"><Leaf size={24}/></span><h2>{t('about')}</h2><p>{t('aboutText')}</p></article><article className="card"><span className="icon-tile"><HandHeart size={24}/></span><h2>{t('why')}</h2><p>{clinic.why[lang]}</p></article></section>
    <section className="band section"><div className="wrap"><div className="section-heading left"><p className="kicker"><span/>{t('arrange')}</p><h2>{t('three')}</h2></div><div className="card-grid steps">{([['detail','detailInfo'],['choose','chooseInfo'],['confirm','confirmInfo']] as const).map(([key,desc],index)=><article className="step-card" key={key}><span>{index+1}</span><h3>{t(key)}</h3><p>{t(desc)}</p></article>)}</div><BookLink lang={lang}/></div></section>
    <section className="band section" data-nosnippet=""><div className="wrap"><h2>{t('hours')}</h2><Hours data={data} compact/>{clinic.notice[lang]&&<p className="notice">{clinic.notice[lang]}</p>}</div></section>
    <section className="section wrap"><h2>{t('faq')}</h2><FAQ data={data}/></section>
    <ContactSection data={data} embedded/>
  </>
}
export function Public({data}:{data:Bootstrap}){
  const {lang,page,clinic}=data
  if(page==='')return <Home data={data}/>
  if(page==='contact')return <ContactSection data={data}/>
  const routes:Record<string,React.ReactNode>={
    doctor:<Doctors data={data}/>,services:<Services data={data} full/>,hours:<><Hours data={data}/>{clinic.notice[lang]&&<p className="notice">{clinic.notice[lang]}</p>}</>,
    faq:<FAQ data={data}/>,privacy:<div className="legal">{clinic.legal.map((entry,i)=><section id={'policy-'+i} className="card" key={i}><h2>{entry.title[lang]}</h2>{i<=1?<TermsContent text={entry.detail[lang]} lang={lang}/>:<p>{entry.detail[lang]}</p>}</section>)}</div>
  }
  return <div className="wrap section page"><h1>{tr(lang,page in routes?page as Word:'notFound')}</h1>{routes[page]??<a className="button outline" href={url(lang)}>{tr(lang,'home')}</a>}</div>
}
export function Footer({data}:{data:Bootstrap}){
  const {lang,clinic}=data
  return <footer><div className="wrap footer-main"><div><Logo lang={lang}/><p>{tr(lang,'label')}</p></div><nav aria-label={tr(lang,'contact')}><a href={url(lang,'contact')}>{tr(lang,'contact')}</a><a href={url(lang,'privacy')}>{tr(lang,'privacy')}</a><a href={url(lang,'faq')}>{tr(lang,'faq')}</a><a href={url(lang,'privacy')+'#policy-1'}>{clinic.legal[1].title[lang]}</a></nav><details><summary>{tr(lang,'install')}</summary><p>{tr(lang,'installInfo')}</p></details></div><div className="wrap footer-bottom"><span>© IntimaYucare</span><a href={url(lang,'privacy')+'#policy-4'}>{clinic.legal[4].title[lang]}</a></div></footer>
}
