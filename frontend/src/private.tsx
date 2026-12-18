import { bookingSchema, email, mobile, name, password } from '../../shared/validation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clipboard, LockKeyhole } from 'lucide-react'
import { canCancel, clinicNow, hhmm, options, type Appointment, type Bootstrap, type Viewer } from '../../shared/clinic'
import { api, nonce } from './client'
import { BookLink, fee, url } from './public'
import { Captcha, Confirm, Field, formData, Notice, Password } from './ui'
import { tr, type Word } from './words'
import GoogleSignIn from './google-sign-in'
import { appointmentTarget } from '../../shared/push-navigation'
import { pushError } from './push-errors'

export function DateTime({data,date,start,change}:{data:Bootstrap;date:string;start:string;change:(date:string,start:string)=>void}){
  const t=(key:Word)=>tr(data.lang,key), times=options(data.clinic,date)
  return <><Field label={t('date')}><input id="booking-date" lang={data.lang} type="date" required min={clinicNow().date} value={date} onChange={e=>change(e.target.value,'')}/></Field>
    {date&&times.length===0?<p className="notice">{t('noHours')}</p>:<Field label={t('time')}><select id="booking-time" required value={start} onChange={e=>change(date,e.target.value)} disabled={!date}><option value="">{t('selectTime')}</option>{times.map(n=><option key={n} value={n}>{hhmm(n)}</option>)}</select></Field>}
    <p className="muted">{t('timeHint')}</p>
  </>
}
function Booking({data,guide}:{data:Bootstrap;guide:(word:Word)=>void}){
  const {lang,clinic}=data, t=(key:Word)=>tr(lang,key)
  const [step,setStep]=useState(0)
  const [form,setForm]=useState({name:'',mobile:'',email:'',date:'',start:'',consent:false})
  const [viewer,setViewer]=useState<Viewer|null>(null)
  const [checked,setChecked]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [token,setToken]=useState('')
  const [reset,setReset]=useState(0)
  const [privateLink,setPrivateLink]=useState('')
  const [copied,setCopied]=useState(false)
  const [keys]=useState(()=>({key:nonce(),proof:nonce()}))
  const title=useRef<HTMLHeadingElement>(null)
  const flight=useRef(false)
  useEffect(()=>{void api<{viewer:Viewer|null}>('me').then(result=>{setViewer(result.viewer);setChecked(true)}).catch(() => {setChecked(true)})},[])
  function move(n:number){
    setError('');setStep(n)
    const instruction=(['step1','step2','step3'] as const)[n]
    if(instruction)guide(instruction)
    requestAnimationFrame(()=>title.current?.focus())
  }
  async function advance(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    if(step===0){
      if(!name.safeParse(form.name).success||!mobile.safeParse(form.mobile).success||(form.email&&!email.safeParse(form.email).success)){setError('invalid');return}
      move(1);return
    }
    if(step===1){
      if(!form.start||!options(clinic,form.date).includes(Number(form.start))){setError('schedule');return}
      move(2);return
    }
    if(flight.current)return
    const payload={...form,...keys,start:Number(form.start),version:clinic.consentVersion,turnstile:token}
    if(!bookingSchema.safeParse(payload).success){setError('invalid');return}
    flight.current=true;setBusy(true);setError('')
    try {
      const response=await api<{guest:boolean}>('book',payload)
      if(response.guest)setPrivateLink(location.origin+url(lang,'guest')+'#'+keys.proof)
      setForm({name:'',mobile:'',email:'',date:'',start:'',consent:false})
      move(3)
    } catch(cause){setError((cause as Error).message);setReset(n=>n+1)}
    finally{flight.current=false;setBusy(false)}
  }
  if(step===3)return <section className="wrap section narrow"><div className="card form-card"><span className="icon-tile"><CheckCircle2 size={25}/></span><h1 ref={title} tabIndex={-1}>{t('received')}</h1><p>{t('pendingNote')}</p>{privateLink?<div className="stack"><Field label={t('guestLink')}><input readOnly value={privateLink} onFocus={e=>e.currentTarget.select()}/></Field><p>{t('guestWarning')}</p><div className="actions"><button className="button outline" onClick={()=>void navigator.clipboard.writeText(privateLink).then(()=>setCopied(true)).catch(()=>setError('offline'))}><Clipboard size={17}/>{t(copied?'copied':'copy')}</button><a className="button primary" href={privateLink}>{t('openLink')}</a></div><Notice lang={lang} error={error}/></div>:<a className="button primary" href={url(lang,'portal')}>{t('history')}</a>}</div></section>
  return <section className="wrap section narrow"><h1>{t('book')}</h1>{clinic.notice[lang]&&<p className="notice">{clinic.notice[lang]}</p>}
    <ol className="progress-steps">{(['patientInfo','preference','review'] as const).map((k,i)=><li key={k} aria-current={i===step?'step':undefined}><span>{i<step?<Check size={16}/>:i+1}</span>{t(k)}</li>)}</ol>
    <form className="card form-card stack" onSubmit={advance}>
      <h2 id="booking-title" ref={title} tabIndex={-1}>{t((['patientInfo','preference','review'] as const)[step])}</h2>
      <p>{t((['step1','step2','step3'] as const)[step])}</p>
      <div className="stack" id="booking-fields">
      {step===0&&<>
        <Field label={t('name')}><input id="booking-name" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></Field>
        <Field label={t('mobile')}><input id="booking-mobile" autoComplete="tel" type="tel" required maxLength={13} value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})}/></Field>
        <Field label={t('email')+' ('+t('optional')+')'}><input autoComplete="email" type="email" maxLength={254} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></Field>
      </>}
      {step===1&&<DateTime data={data} date={form.date} start={form.start} change={(date,start)=>setForm({...form,date,start})}/>}
      {step===2&&<>
        <dl className="facts">{([[t('name'),form.name],[t('mobile'),form.mobile],[t('email'),form.email],[t('date'),form.date],[t('time'),hhmm(Number(form.start))],[t('fee'),fee(clinic,lang)]]).filter(([,v])=>v).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <a className="text-link" href={url(lang,'privacy')+'#policy-2'} target="_blank" rel="noreferrer">{clinic.legal[2].title[lang]}</a>
        <label className="checkbox"><input required type="checkbox" checked={form.consent} onChange={e=>setForm({...form,consent:e.target.checked})}/>{t('consent')}</label>
        {!viewer&&<Captcha siteKey={data.siteKey} lang={lang} onToken={setToken} reset={reset}/>}
      </>}
      </div><Notice lang={lang} error={error}/>
      <div className="actions">{step>0&&<button type="button" disabled={busy} className="button outline" onClick={()=>move(step-1)}><ArrowLeft size={17}/>{t('prev')}</button>}<button id="booking-next" disabled={busy||step===2&&!checked} className="button primary">{t(busy?'sending':step===2?'submit':'next')}<ArrowRight size={17}/></button></div>
    </form>
  </section>
}
function DoctorAuth({data}:{data:Bootstrap}){
  const {lang,page}=data,t=(key:Word)=>tr(lang,key)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [two,setTwo]=useState(false)
  const [secret,setSecret]=useState('')
  const [codes,setCodes]=useState<string[]>([])
  const setup=page==='setup', signIn=!setup
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const form=formData(e)
    if(!signIn&&(!password.safeParse(form.password).success||form.password!==form.confirmation)){setError(form.password!==form.confirmation?'mismatch':'invalid');return}
    setBusy(true);setError('')
    try {
      const response=await api<{role?:string;secret?:string;codes?:string[]}>(setup?'setup':'login',{...form,secret:secret||undefined})
      if(setup){
        if(response.secret)setSecret(response.secret)
        if(response.codes)setCodes(response.codes)
      } else {
        const target=appointmentTarget(location.hash)
        location.assign(url(lang,'dashboard')+(target?'#appointment='+target:''))
      }
    } catch(cause){const message=(cause as Error).message;setError(message);if(message==='twoFactor')setTwo(true)}
    finally{setBusy(false)}
  }
  return <section className="wrap section narrow"><div className="card form-card"><span className="icon-tile"><LockKeyhole size={24}/></span><h1>{t(page as Word)}</h1>
    {codes.length>0?<div className="stack"><p>{t('recoveryCodes')}</p><ul className="code-list">{codes.map(code=><li key={code}><code>{code}</code></li>)}</ul><a className="button primary" href={url(lang,'doctor-login')}>{t('login')}</a></div>:
    <form className="stack" onSubmit={submit}>
      {setup&&<Field label={t('name')}><input name="name" required maxLength={100} autoComplete="name"/></Field>}
      {setup&&<Field label={t('email')}><input name="email" type="email" required maxLength={254} autoComplete="email"/></Field>}
      {setup&&<Field label={t('bootstrap')}><input name="key" type="password" required autoComplete="off"/></Field>}
      {signIn&&<Field label={t('identifier')}><input name="identifier" required autoComplete="username" maxLength={254}/></Field>}
      <Password lang={lang} label={t('password')} autoComplete={signIn?'current-password':'new-password'}/>
      {!signIn&&<><small>{t('passwordHint')}</small><Password lang={lang} label={t('confirmPassword')} autoComplete="new-password"/></>}
      {setup&&secret&&<><p>{t('authSetup')}</p><code>{secret}</code></>}
      {(two||setup&&secret)&&<Field label={t('authCode')}><input autoFocus name="code" required maxLength={64} autoComplete="one-time-code"/></Field>}
      <Notice lang={lang} error={error}/>
      <button disabled={busy} className="button primary">{t(busy?'sending':page as Word)}</button>
    </form>}
  </div></section>
}
function Patient({data}:{data:Bootstrap}){
  const {lang,clinic,page}=data,t=(key:Word)=>tr(lang,key)
  const guest=page==='guest'
  const [viewer,setViewer]=useState<Viewer|null>(null)
  const [items,setItems]=useState<Appointment[]>([])
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  const [push,setPush]=useState(false)
  const [capable,setCapable]=useState(false)
  const proof=useRef('')
  useEffect(()=>{
    let active=true
    async function load(){
      try{
        if(guest){
          proof.current=location.hash.slice(1)
          if(!/^[a-f0-9]{64}$/.test(proof.current))throw new Error('missing')
          const result=await api<{item:Appointment}>('guest',{proof:proof.current})
          if(active)setItems([result.item])
          return
        }
        const result=await api<{viewer:Viewer|null}>('me')
        if(!result.viewer){location.replace(url(lang,'login')+(['#history','#notifications'].includes(location.hash)?location.hash:''));return}
        if(result.viewer.role==='doctor'){location.replace(url(lang,'dashboard'));return}
        if(!active)return
        setViewer(result.viewer)
        setItems((await api<{items:Appointment[]}>('history')).items)
        if(data.pushKey&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window){
          setCapable(true)
          const registration=await navigator.serviceWorker.ready
          const subscription=await registration.pushManager.getSubscription()
          if(subscription&&Notification.permission==='granted'){
            await api('push',{...subscription.toJSON(),lang},'PUT')
          }
          setPush(!!subscription)
        }
      }catch(cause){if(active)setError((cause as Error).message)}
      finally{if(active)setLoading(false)}
    }
    void load()
    return ()=>{active=false}
  },[guest,lang,data.pushKey])
  useEffect(()=>{
    if(guest||loading||!viewer)return
    const reveal=()=>{
      let target=location.hash
      try{
        const saved=sessionStorage.getItem('intimacare-account-section')
        if(!target&&saved)target=saved
        sessionStorage.removeItem('intimacare-account-section')
      }catch{}
      if(!['#history','#notifications'].includes(target))return
      const heading=document.getElementById(target.slice(1))
      if(heading){history.replaceState(null,'',target);heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'})}
    }
    reveal()
    window.addEventListener('hashchange',reveal)
    return ()=>window.removeEventListener('hashchange',reveal)
  },[guest,loading,viewer])
  async function cancel(item:Appointment){
    setError('')
    try{
      await api(guest?'guest/cancel':'history/'+item.id+'/cancel',guest?{proof:proof.current}:{})
      setItems(old=>old.map(a=>a.id===item.id?{...a,state:'cancelled',updated_at:Date.now()}:a))
    }catch(cause){setError((cause as Error).message)}
  }
  async function togglePush(){
    setError('')
    try {
      if(!push&&await Notification.requestPermission()!=='granted')throw new Error('unavailable')
      const registration=await navigator.serviceWorker.ready
      const current=await registration.pushManager.getSubscription()
      if(push&&current){
        await api('push/disable',{endpoint:current.endpoint})
        await current.unsubscribe()
        setPush(false)
      }else{
        const key=Uint8Array.from(atob(data.pushKey!.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
        const subscription=current??await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
        try{await api('push',{...subscription.toJSON(),lang},'PUT')}
        catch(cause){if(!current)await subscription.unsubscribe();throw cause}
        const status=await navigator.serviceWorker.ready
        status.active?.postMessage({type:'language',lang})
        setPush(true)
      }
    }catch(cause){setError(pushError(cause))}
  }
  async function signOut(){
    try{await api('logout',{});location.assign(url(lang))}
    catch(cause){setError((cause as Error).message)}
  }
  return <section className="wrap section patient-page"><h1>{guest?t('guest'):viewer?t('welcome')+', '+viewer.name:t('portal')}</h1>
    {!guest&&viewer&&<div className="actions"><BookLink lang={lang}/><a className="button outline" href={url(lang,'contact')}>{t('contactClinic')}</a><button className="button outline" onClick={()=>void signOut()}>{t('logout')}</button></div>}
    <Notice lang={lang} error={error}/>
    {loading?<p role="status" className="skeleton">{t('sending')}</p>:<div className="stack"><h2 id={guest?undefined:'history'} tabIndex={-1}>{guest?t('guest'):t('history')}</h2>
      {!items.length&&!error&&<p className="card">{t('noBookings')}</p>}
      {items.map(item=><article className="card appointment" key={item.id}><div><strong>{item.date} · {hhmm(item.start)}</strong><p>{item.name}</p></div><span className={'badge '+item.state}>{t(item.state)}</span>{canCancel(item,clinic.cancelHours)&&<Confirm lang={lang} title={t('cancelConfirm')} action={()=>void cancel(item)}>{t('cancel')}</Confirm>}</article>)}
    </div>}
    {!guest&&viewer&&<section className="card stack"><h2 id='notifications' tabIndex={-1}>{t('notifications')}</h2><p>{t('pushOptional')}</p>
      {items.slice().sort((a,b)=>b.updated_at-a.updated_at).slice(0,5).map(item=><p key={item.id}>{t('update')} · {item.date} · {t(item.state)}</p>)}
      {capable?<button className="button outline" onClick={()=>void togglePush()}>{t(push?'pushDisable':'pushEnable')}</button>:<p>{t('pushFallback')}</p>}
    </section>}
  </section>
}
export default function Private(props:{data:Bootstrap;guide:(word:Word)=>void}){
  const {data}=props
  if(data.page==='book')return <Booking {...props}/>
  if(data.page==='portal'||data.page==='guest')return <Patient data={data}/>
  if(data.page==='login')return <GoogleSignIn data={data}/>
  return <DoctorAuth data={data}/>
}
