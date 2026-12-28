import { serviceCategories, servicesPerCategory } from '../../shared/service-categories'
import { clinicContentSchema, canAddService } from '../../shared/validation'
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { Activity, CalendarDays, ClipboardList, Clock3, FileText, LayoutDashboard, Settings } from 'lucide-react'
import { clinicNow, hhmm, pair, type Appointment, type Bootstrap, type Clinic, type Lang, type Viewer } from '../../shared/clinic'
import { api, nonce } from './client'
import { labels, url } from './public'
import { DateTime } from './private'
import { Confirm, Field, formData, Notice } from './ui'
import { tr, errorWord, type Word } from './words'
import DoctorNotifications from './doctor-notifications'
import {StatusToast, notify} from './toasts'
import { appointmentTarget } from '../../shared/push-navigation'

const Calendar=lazy(()=>import('./calendar'))
const tabs=[['overview',LayoutDashboard],['requests',ClipboardList],['calendar',CalendarDays],['schedule',Clock3],['website',FileText],['audit',Activity],['tools',Settings]] as const
type Tab=typeof tabs[number][0]
type Listing={items:Appointment[];more:boolean}
const states=['pending','accepted','declined','cancelled','completed'] as const
const minutes=(s:string)=>{const [h,m]=s.split(':').map(Number);return h*60+m}
const empty=()=>pair('','')
const contactFields=['primaryContact','secondaryContact'] as const
const wordFields=[['clinicName','clinicName'],['address','address'],['city','city'],['hero','heading'],['intro','intro'],['why','why'],['notice','notice'],['seo','seo']] as const
const profileFields=[['name','doctorName'],['qualifications','qualification'],['registration','registration'],['experience','experience'],['specialty','specialty'],['biography','biography'],['approach','approach'],['achievements','achievement']] as const
function Translation({label,value,change,multi,requiredMessage,showErrors,idPrefix}:{label:string;value:{en:string;hi:string};change:(v:{en:string;hi:string})=>void;multi?:boolean;requiredMessage?:string;showErrors?:boolean;idPrefix?:string}){
  return <div className="details-grid">{(['en','hi'] as const).map(code=>{
    const id=idPrefix? idPrefix+'-'+code:undefined
    const invalid=!!requiredMessage&&(!!showErrors||value[code].length>0)&&!value[code].trim()
    const props={id,lang:code,value:value[code],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change({...value,[code]:e.target.value}),maxLength:4000,'aria-required':requiredMessage?true:undefined,'aria-invalid':invalid||undefined,'aria-describedby':invalid&&id?id+'-error':undefined}
    return <div key={code}><Field label={label+' · '+(code==='en'?'English':'हिन्दी')}>{multi?<textarea {...props}/>:<input {...props}/>}</Field>
      {invalid&&<small className="contact-field-error" id={id? id+'-error':undefined} role="alert">{requiredMessage}</small>}
    </div>
  })}</div>
}
function SettingsEditor({data,kind}:{data:Bootstrap;kind:'website'|'schedule'}){
  const {lang}=data,t=(key:Word)=>tr(lang,key)
  const [form,setForm]=useState<Clinic|null>(null)
  const [message,setMessage]=useState('')
  const [contactErrors,setContactErrors]=useState<string[]>([])
  const [showServiceErrors,setShowServiceErrors]=useState(false)
  const [busy,setBusy]=useState(false)
  useEffect(()=>{api<Clinic>('doctor/content').then(setForm).catch(e=>setMessage(e.message))},[])
  if(!form)return <><Notice lang={lang} error={message}/>{!message&&<p role="status">{t('sending')}</p>}</>
  function change<K extends keyof Clinic>(key:K,value:Clinic[K]){setForm(previous=>previous&&({...previous,[key]:value}))}
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const parsed=clinicContentSchema.safeParse(form)
    if(!parsed.success){
      const invalid=contactFields.filter(key=>parsed.error.issues.some(issue=>issue.path[0]===key))
      setContactErrors(invalid)
      const serviceIssue=parsed.error.issues.find(issue=>issue.path[0]==='services')
      setShowServiceErrors(!!serviceIssue)
      setMessage(invalid.length?'':serviceIssue?'serviceFieldsInvalid':'invalid')
      if(serviceIssue&&serviceIssue.path.length===4)document.getElementById('service-'+serviceIssue.path.slice(1).join('-'))?.focus()
      if(invalid.length)document.getElementById('settings-'+invalid[0])?.focus()
      return
    }
    setContactErrors([])
    setMessage('');setBusy(true)
    try {await api('doctor/content',parsed.data,'PUT');setMessage('saved')}
    catch(cause){setMessage((cause as Error).message)}
    finally{setBusy(false)}
  }
  return <form className="card stack editor" onSubmit={save}>
    {kind==='website'?<>
      <fieldset className="stack"><legend>{t('contact')}</legend>
        <p id="contact-number-hint">{t('contactNumberHint')}</p>
        <div className="details-grid">{contactFields.map(key=>{
          const invalid=contactErrors.includes(key)
          const id='settings-'+key
          return <div key={key}>
            <Field label={t(key)}><input id={id} type="tel" dir="ltr" maxLength={40} value={form[key]} aria-invalid={invalid||undefined}
              aria-describedby={'contact-number-hint'+(invalid?' '+id+'-error':'')}
              onChange={e=>{change(key,e.target.value);setContactErrors(errors=>errors.filter(field=>field!==key))}}/></Field>
            {invalid&&<small className="contact-field-error" id={id+'-error'} role="alert">{t('contactNumberInvalid')}</small>}
          </div>
        })}</div>
      </fieldset>
      {([0,1] as const).map(index=>{
        const profile=form.doctorProfiles[index]
        const update=(next:Clinic['doctorProfiles'][number])=>change('doctorProfiles',index===0?[next,form.doctorProfiles[1]]:[form.doctorProfiles[0],next])
        return <fieldset className="stack" key={index}><legend>{t(index===0?'doctorProfileOne':'doctorProfileTwo')}</legend>
          {profileFields.map(([key,label])=><Translation key={key} label={t(label)} value={profile[key]}
            multi={key==='biography'||key==='achievements'||key==='approach'} change={value=>update({...profile,[key]:value})}/>)}
          <Field label={t('photo')}><input type="url" maxLength={450} value={profile.photo} onChange={e=>update({...profile,photo:e.target.value})}/></Field>
        </fieldset>
      })}
      {wordFields.map(([key,label])=><Translation key={key} label={t(label)} value={form[key]} multi={['intro','why','notice','seo'].includes(key)} change={v=>change(key,v)}/>)}
      <div className="details-grid">{([['phone','phone'],['whatsapp','waNumber'],['email','email']] as const).map(([key,label])=><Field key={key} label={t(label)}><input type={key==='email'?'email':'tel'} value={form[key]} onChange={e=>change(key,e.target.value)}/></Field>)}
      <Field label={t('fee')}><input type="number" min="0" max="100000" value={form.fee??''} onChange={e=>change('fee',e.target.value===''?null:Number(e.target.value))}/></Field></div>
      <fieldset className="stack"><legend>{t('services')}</legend><p>{t('serviceReview')}</p><p>{t('serviceRequiredHint')}</p>
        {serviceCategories.map(category=><fieldset className="stack service-editor-category" key={category}><legend>{t(category)}</legend>
          {form.services.map((entry,i)=>entry.category===category&&<div className="card stack" key={i}>
            <Translation label={t('title')} value={entry.title} requiredMessage={t('serviceFieldRequired')} showErrors={showServiceErrors} idPrefix={'service-'+i+'-title'} change={value=>change('services',form.services.map((item,index)=>index===i?{...item,title:value}:item))}/>
            <Translation label={t('summary')} value={entry.short} requiredMessage={t('serviceFieldRequired')} showErrors={showServiceErrors} idPrefix={'service-'+i+'-short'} change={value=>change('services',form.services.map((item,index)=>index===i?{...item,short:value}:item))}/>
            <Translation label={t('description')} value={entry.detail} multi change={value=>change('services',form.services.map((item,index)=>index===i?{...item,detail:value}:item))}/>
            <button type="button" className="button outline" onClick={()=>change('services',form.services.filter((_,index)=>index!==i))}>{t('remove')}</button>
          </div>)}
          {form.services.filter(item=>item.category===category).length>=servicesPerCategory&&<p>{t('serviceCategoryLimit')} {servicesPerCategory}</p>}
          <button type="button" className="button outline" disabled={busy||!canAddService(form.services,category)} onClick={()=>setForm(previous=>previous&&canAddService(previous.services,category)?{...previous,services:[...previous.services,{category,title:empty(),short:empty(),detail:empty()}]}:previous)}>{t('add')}</button>
        </fieldset>)}
      </fieldset>
      {(['faq','legal'] as const).map(key=><fieldset className="stack" key={key}><legend>{t(key==='legal'?'privacy':key)}</legend>
        {form[key].map((entry,i)=><div className="card stack" key={i}>
          <Translation label={t('title')} value={entry.title} change={value=>change(key,form[key].map((item,index)=>index===i?{...item,title:value}:item) as never)}/>
          <Translation label={t('description')} value={entry.detail} multi change={value=>change(key,form[key].map((item,index)=>index===i?{...item,detail:value}:item) as never)}/>
          {key!=='legal'&&<button type="button" className="button outline" onClick={()=>change(key,form[key].filter((_,index)=>index!==i) as never)}>{t('remove')}</button>}
        </div>)}
        {key!=='legal'&&<button type="button" className="button outline" disabled={form[key].length>=25} onClick={()=>{
          const entry={title:empty(),short:empty(),detail:empty()}
          change('faq',[...form.faq,entry])
        }}>{t('add')}</button>}
      </fieldset>)}
      <Field label={t('consentVersion')}><input required maxLength={40} value={form.consentVersion} onChange={e=>change('consentVersion',e.target.value)}/></Field><small>{t('legalVersionHint')}</small>
    </>:<>
      <div className="details-grid">{(['duration','cancelHours'] as const).map(key=><Field key={key} label={t(key)}><input type="number" required min={key==='duration'?5:0} max={key==='duration'?120:168} value={form[key]} onChange={e=>change(key,Number(e.target.value))}/></Field>)}</div>
      {[1,2,3,4,5,6,0].map(day=>{
        const current=form.schedule.find(item=>item.day===day)
        const update=(entry:NonNullable<typeof current>)=>change('schedule',form.schedule.map(item=>item.day===day?entry:item))
        return <fieldset className="stack" key={day}><legend>{labels(day,lang)}</legend>
          <label className="checkbox"><input type="checkbox" checked={!!current} onChange={e=>change('schedule',e.target.checked?[...form.schedule,{day,open:540,close:1080,from:600,to:1020,breaks:[]}]:form.schedule.filter(item=>item.day!==day))}/>{current?t('opening'):t('closed')}</label>
          {current&&<>
            <div className="time-editor">{([['open','opening'],['close','opening'],['from','consultations'],['to','consultations']] as const).map(([key,label])=><Field key={key} label={t(label)+' · '+t(key==='open'||key==='from'?'from':'to')}><input type="time" required value={hhmm(current[key])} onChange={e=>update({...current,[key]:minutes(e.target.value)||0})}/></Field>)}</div>
            <div className="stack">{current.breaks.map(([start,end],i)=><div className="time-editor" key={i}>
              <Field label={t('breaks')+' · '+t('from')}><input type="time" required value={hhmm(start)} onChange={e=>update({...current,breaks:current.breaks.map((item,j)=>j===i?[minutes(e.target.value)||0,end]:item)})}/></Field>
              <Field label={t('breaks')+' · '+t('to')}><input type="time" required value={hhmm(end)} onChange={e=>update({...current,breaks:current.breaks.map((item,j)=>j===i?[start,minutes(e.target.value)||0]:item)})}/></Field>
              <button className="button outline" type="button" onClick={()=>update({...current,breaks:current.breaks.filter((_,j)=>j!==i)})}>{t('remove')}</button>
            </div>)}</div>
            <button type="button" disabled={current.breaks.length>=8} className="button outline" onClick={()=>update({...current,breaks:[...current.breaks,[780,840]]})}>{t('add')} · {t('breaks')}</button>
          </>}
        </fieldset>
      })}
      <fieldset className="stack"><legend>{t('holidays')}</legend>
        {form.holidays.map((holiday,i)=><div className="card stack" key={i}><Field label={t('date')}><input type="date" required value={holiday.date} onChange={e=>change('holidays',form.holidays.map((item,j)=>j===i?{...item,date:e.target.value}:item))}/></Field><Translation label={t('title')} value={holiday.label} change={value=>change('holidays',form.holidays.map((item,j)=>j===i?{...item,label:value}:item))}/><button type="button" className="button outline" onClick={()=>change('holidays',form.holidays.filter((_,j)=>j!==i))}>{t('remove')}</button></div>)}
        <button type="button" className="button outline" disabled={form.holidays.length>=100} onClick={()=>change('holidays',[...form.holidays,{date:clinicNow().date,label:empty()}])}>{t('add')}</button>
      </fieldset>
    </>}
    {message==='saved'?<StatusToast message="saved"/>:<Notice lang={lang} error={message}/>}
    <button className="button primary" disabled={busy}>{t(busy?'sending':'save')}</button>
  </form>
}
function WalkIn({data,done}:{data:Bootstrap;done:()=>void}){
  const t=(key:Word)=>tr(data.lang,key)
  const [date,setDate]=useState(''),[start,setStart]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[clinic,setClinic]=useState(data.clinic)
  useEffect(()=>{api<Clinic>('doctor/content').then(setClinic).catch(e=>setError(e.message))},[])
  async function create(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const v=formData(e);setBusy(true);setError('')
    try{
      await api('doctor/walk-in',{...v,date,start:Number(start),consent:v.consent==='on',key:nonce(),proof:nonce(),version:clinic.consentVersion})
      done()
    }catch(cause){setError((cause as Error).message)}finally{setBusy(false)}
  }
  return <form onSubmit={create} className="stack card">
    <div className="details-grid"><Field label={t('name')}><input required name="name"/></Field><Field label={t('mobile')}><input required name="mobile" type="tel"/></Field><Field label={t('email')+' ('+t('optional')+')'}><input name="email" type="email"/></Field></div>
    <DateTime data={{...data,clinic}} date={date} start={start} change={(day,time)=>{setDate(day);setStart(time)}}/>
    <label className="checkbox"><input name="consent" type="checkbox" required/>{t('walkConsent')}</label>
    <Notice lang={data.lang} error={error}/><button className="button primary" disabled={busy}>{t('walkIn')}</button>
  </form>
}
function Tools({data}:{data:Bootstrap}){
  const {lang}=data,t=(key:Word)=>tr(lang,key)
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  const [report,setReport]=useState<{scanned:number;partial:boolean;counts:Record<string,number>}|null>(null)
  const reasons:Record<string,Word>={active:'retentionActive',legacy_unreviewed:'retentionLegacy',legal_hold:'legalHold',unresolved_issue:'unresolvedIssue',related_active_appointment:'retentionRelated',not_due:'retentionNotDue',eligible:'retentionEligible'}
  async function preview(){
    setError('');setBusy(true);setReport(null)
    try{setReport(await api('doctor/retention'))}
    catch(cause){setError((cause as Error).message)}finally{setBusy(false)}
  }
  return <div className="stack"><Notice lang={lang} error={error}/>
    <section className="card stack"><h2>{t('backup')}</h2><p>{t('backupInfo')}</p></section>
    <section className="card stack"><h2>{t('retention')}</h2><p>{t('retentionText')}</p><button className="button outline" disabled={busy} onClick={()=>void preview()}>{t(busy?'sending':'retentionPreview')}</button>{report&&<div className="stack" aria-live="polite"><p>{t('retentionNoPurge')}</p><p>{t('retentionScanned')}: {report.scanned}</p>{report.partial&&<p>{t('retentionPartial')}</p>}<dl>{Object.entries(report.counts).map(([reason,count])=><div key={reason}><dt>{t(reasons[reason])}</dt><dd>{count}</dd></div>)}</dl></div>}</section>
  </div>
}
const auditLabels: Record<string,{en:string;hi:string}>={
  doctor_configured:pair('Doctor account created','डॉक्टर खाता बनाया गया'),
  doctor_login:pair('Doctor signed in','डॉक्टर ने लॉग इन किया'),
  patient_recovery_issued:pair('Patient recovery code issued','मरीज़ का रिकवरी कोड दिया गया'),
  patient_google_link_issued:pair('Patient Google linking code issued','मरीज़ का Google लिंक कोड दिया गया'),
  walk_in:pair('Walk-in recorded','बिना बुकिंग की मुलाकात दर्ज हुई'),
  patient_cancelled:pair('Patient cancelled appointment','मरीज़ ने अपॉइंटमेंट रद्द किया'),
  content_changed:pair('Website content saved','वेबसाइट की जानकारी सहेजी गई'),
  schedule_changed:pair('Schedule updated','समय-सारणी बदली गई'),
  csv_export:pair('Appointment CSV exported','अपॉइंटमेंट CSV डाउनलोड किया गया'),
  appointment_accepted:pair('Appointment accepted','अपॉइंटमेंट स्वीकृत हुआ'),
  appointment_declined:pair('Appointment declined','अपॉइंटमेंट अस्वीकृत हुआ'),
  appointment_cancelled:pair('Appointment cancelled','अपॉइंटमेंट रद्द हुआ'),
  appointment_completed:pair('Appointment marked completed','अपॉइंटमेंट पूर्ण दर्ज हुआ'),
  retention_hold_changed:pair('Retention exception updated','रिकॉर्ड रखने का अपवाद बदला गया'),
  retention_run:pair('Retention cleanup run','पुराने रिकॉर्ड हटाए गए')
}
function Audit({lang}:{lang:Lang}){
  const [items,setItems]=useState<{action:string;created_at:number}[]>([]),[error,setError]=useState('')
  useEffect(()=>{api<{items:{action:string;created_at:number}[]}>('doctor/audit').then(r=>setItems(r.items)).catch(e=>setError(e.message))},[])
  return <div className="card stack"><Notice lang={lang} error={error}/>{!items.length&&!error&&<p>{tr(lang,'none')}</p>}{items.map((a,i)=><div className="appointment" key={i}><strong>{auditLabels[a.action]?.[lang]??tr(lang,'audit')}</strong><time>{new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(a.created_at)}</time></div>)}</div>
}
function RetentionHolds({item,lang,save}:{item:Appointment;lang:Lang;save:(key:'legal_hold'|'unresolved_issue',value:boolean)=>Promise<boolean>}){
  const [values,setValues]=useState({legal_hold:!!item.legal_hold,unresolved_issue:!!item.unresolved_issue})
  const [busy,setBusy]=useState(false)
  useEffect(()=>setValues({legal_hold:!!item.legal_hold,unresolved_issue:!!item.unresolved_issue}),[item.legal_hold,item.unresolved_issue])
  async function change(key:'legal_hold'|'unresolved_issue',value:boolean){
    if(busy)return
    const previous=values
    setValues({...values,[key]:value});setBusy(true)
    try{if(!await save(key,value))setValues(previous)}finally{setBusy(false)}
  }
  return <div className="stack" role="group" aria-label={tr(lang,'retention')} aria-busy={busy}>
    <label className="checkbox"><input type="checkbox" disabled={busy} checked={values.legal_hold} onChange={e=>void change('legal_hold',e.target.checked)}/>{tr(lang,'legalHold')}</label>
    <label className="checkbox"><input type="checkbox" disabled={busy} checked={values.unresolved_issue} onChange={e=>void change('unresolved_issue',e.target.checked)}/>{tr(lang,'unresolvedIssue')}</label>
    {busy&&<p role="status">{tr(lang,'sending')}</p>}
  </div>
}
function Appointments({data,tab,target=''}:{data:Bootstrap;tab:'overview'|'calendar'|'requests';target?:string}){
  const {lang}=data,t=(key:Word)=>tr(lang,key)
  const [listing,setListing]=useState<Listing>({items:[],more:false})
  const [filter,setFilter]=useState('')
  const [offset,setOffset]=useState(0)
  const [revision,refresh]=useState(0)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(true)
  const inFlight=useRef(new Set<string>())
  const [changing,setChanging]=useState<Set<string>>(new Set())
  const [walk,setWalk]=useState(false)
  const [summary,setSummary]=useState<Listing[]>([])
  const today=clinicNow().date
  const base=tab==='overview'?'from='+today:filter
  useEffect(()=>{
    if(tab==='calendar')return
    let active=true;setBusy(true)
    async function load(){
      try {
        const result=target&&tab==='requests'?[{items:[(await api<{item:Appointment}>('doctor/appointments/'+target)).item],more:false}]:tab==='overview'?await Promise.all([
          api<Listing>('doctor/appointments?from='+today+'&to='+today),
          api<Listing>('doctor/appointments?state=pending'),
          api<Listing>('doctor/appointments?state=accepted&sort=soon&'+base)
        ]):[await api<Listing>('doctor/appointments?'+base+'&offset='+offset)]
        if(!active)return
        setListing(result[0]);setSummary(result)
      } catch(cause){if(active)setError((cause as Error).message)}
      finally{if(active)setBusy(false)}
    }
    void load()
    return ()=>{active=false}
  },[base,offset,revision,tab,today,target])
  async function change(id:string,state:string){
    if(inFlight.current.has(id))return
    inFlight.current.add(id);setChanging(new Set(inFlight.current))
    try{
      await api('doctor/appointments/'+id,{state})
      const update=(value:Listing)=>({...value,items:value.items.map(item=>item.id===id?{...item,state:state as Appointment['state']}:item)})
      setListing(update);setSummary(previous=>previous.map(update));refresh(n=>n+1)
      notify('appointmentUpdated','success')
    }catch(cause){notify(errorWord((cause as Error).message),'error')}
    finally{inFlight.current.delete(id);setChanging(new Set(inFlight.current))}
  }
  async function hold(item:Appointment,key:'legal_hold'|'unresolved_issue',value:boolean){
    setError('')
    try{await api('doctor/appointments/'+item.id+'/holds',{[key]:value});refresh(n=>n+1);return true}
    catch(cause){setError((cause as Error).message);return false}
  }
  function apply(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    setOffset(0);setError('')
    setFilter(new URLSearchParams(Object.entries(formData(e)).filter(([,v])=>v)).toString())
  }
  const rows=(items:Appointment[])=>items.length?<div className="stack">{items.map(item=><article className="card appointment" key={item.id}>
    <div><strong>{item.name}</strong><p>{item.date} · {hhmm(item.start)} · <a href={'tel:'+item.mobile}>{item.mobile}</a></p>{item.email&&<p><a href={'mailto:'+item.email}>{item.email}</a></p>}</div><span className={'badge '+item.state}>{t(item.state)}</span>
    <div className="actions" aria-busy={changing.has(item.id)}>
      <fieldset className="appointment-action-set" disabled={changing.has(item.id)}>
      {item.state==='pending'&&<><button type="button" className="button primary" onClick={()=>void change(item.id,'accepted')}>{t(changing.has(item.id)?'sending':'accept')}</button><Confirm title={t('actionConfirm')} lang={lang} action={()=>void change(item.id,'declined')}>{t('decline')}</Confirm></>}
      {['pending','accepted'].includes(item.state)&&<Confirm title={t('cancelConfirm')} lang={lang} action={()=>void change(item.id,'cancelled')}>{t('cancel')}</Confirm>}
      {item.state==='accepted'&&<Confirm title={t('completionConfirm')} lang={lang} action={()=>void change(item.id,'completed')}>{t('markCompleted')}</Confirm>}
      </fieldset>
    </div>
    <div className="stack">
      {item.final_status_at&&<p>{t(item.completed_at?'completedAt':'finalStatusAt')}: <time dateTime={new Date(item.final_status_at).toISOString()}>{new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(item.final_status_at)}</time></p>}
      <RetentionHolds item={item} lang={lang} save={(key,value)=>hold(item,key,value)}/>
    </div>
  </article>)}</div>:<p className="card">{t('noBookings')}</p>
  if(tab==='calendar')return <Suspense fallback={<p role="status">{t('sending')}</p>}><Calendar lang={lang}/></Suspense>
  return <div className="stack">
    <div className="actions"><button className="button primary" onClick={()=>setWalk(!walk)}>{t(walk?'close':'walkIn')}</button>{tab==='requests'&&<a className="button outline" href={'/api/doctor/export?'+filter} download>{t('export')}</a>}</div>
    {walk&&<WalkIn data={data} done={()=>{setWalk(false);refresh(n=>n+1)}}/>}
    {tab==='requests'&&<form className="card filter-grid" onSubmit={apply}>
      <Field label={t('search')}><input name="q" maxLength={100}/></Field>
      <Field label={t('from')}><input type="date" name="from"/></Field><Field label={t('to')}><input type="date" name="to"/></Field>
      <Field label={t('state')}><select name="state"><option value="">{t('all')}</option>{states.map(state=><option key={state} value={state}>{t(state)}</option>)}</select></Field>
      <button className="button outline">{t('filter')}</button>
    </form>}
    <Notice lang={lang} error={error}/>
    {busy?<p className="skeleton" role="status">{t('sending')}</p>:tab==='overview'?
      <>{(['today','pending','upcoming'] as const).map((label,i)=><section className="stack" key={label}><h2>{t(label)}</h2>{rows((summary[i]?.items??[]).filter(a=>i!==2||a.state==='accepted').slice(0,5))}</section>)}</>:
      <>{rows(listing.items)}<div className="actions">{offset>0&&<button className="button outline" onClick={()=>setOffset(offset-100)}>{t('previousPage')}</button>}{listing.more&&<button className="button outline" onClick={()=>setOffset(offset+100)}>{t('nextPage')}</button>}</div></>}
  </div>
}
export default function Dashboard({data}:{data:Bootstrap}){
  const {lang}=data,t=(key:Word)=>tr(lang,key)
  const [tab,setTab]=useState<Tab>('overview'),[viewer,setViewer]=useState<Viewer|null>(null),[error,setError]=useState('')
  const [target,setTarget]=useState('')
  useEffect(()=>{
    const update=()=>{const id=appointmentTarget(location.hash);setTarget(id);if(id)setTab('requests')}
    update();window.addEventListener('hashchange',update)
    return ()=>window.removeEventListener('hashchange',update)
  },[])
  useEffect(()=>{
    api<{viewer:Viewer|null}>('me').then(({viewer:account})=>{
      if(account?.role!=='doctor'){location.replace(url(lang,account?'portal':'doctor-login'));return}
      setViewer(account)
    }).catch(e=>setError(e.message))
  },[lang])
  async function signout(){
    try{await api('logout',{});location.assign(url(lang))}
    catch(cause){setError((cause as Error).message)}
  }
  return <div className="wrap section dash"><aside><nav className="dash-nav" aria-label={t('dashboard')}>{tabs.map(([key,Icon])=><button type="button" key={key} aria-current={tab===key?'page':undefined} onClick={()=>setTab(key)}><Icon size={19}/>{t(key)}</button>)}</nav></aside>
    <section className="stack dash-content"><div className="dash-heading"><div><p className="kicker">{t('dashboard')}</p><h1>{t(tab)}</h1></div>{viewer&&<button className="button outline" onClick={()=>void signout()}>{t('logout')}</button>}</div>
    <Notice lang={lang} error={error}/>
    {!viewer&&!error?<p className="skeleton" role="status">{t('sending')}</p>:viewer&&<>
      {(tab==='overview'||tab==='tools')&&<DoctorNotifications data={data}/>}
      {target&&tab==='requests'&&<button className="button outline" onClick={()=>{setTarget('');history.replaceState(null,'',location.pathname)}}>{t('pushAllAppointments')}</button>}
      {(tab==='overview'||tab==='requests'||tab==='calendar')&&<Appointments key={tab} data={data} tab={tab} target={target}/>}
      {(tab==='website'||tab==='schedule')&&<SettingsEditor key={tab} data={data} kind={tab}/>}
      {tab==='audit'&&<Audit lang={lang}/>}
      {tab==='tools'&&<Tools data={data}/>}
    </>}
    </section></div>
}
