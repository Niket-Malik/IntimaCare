import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { CalendarDays, CircleHelp, House, Menu, Phone, UserRound, X } from 'lucide-react'
import { publicRoutes, type Bootstrap, type Viewer } from '../../shared/clinic'
import { api, preference } from './client'
import { BookLink, Footer, Logo, nav, Public, url } from './public'
import { tr, type Word } from './words'

const Help = lazy(()=>import('./help'))
const Private = lazy(()=>import('./private'))
const Dashboard = lazy(()=>import('./dashboard'))
export const privateRoutes=['book','login','doctor-login','portal','dashboard','guest','setup']
export function App({data}:{data:Bootstrap}){
  const {lang,page}=data
  const t=(key:Word)=>tr(lang,key)
  const [menu,setMenu]=useState(false)
  const [fragment,setFragment]=useState('')
  const [help,setHelp]=useState(false)
  const [helpOpened,setHelpOpened]=useState(false)
  const [offer,setOffer]=useState(false)
  const [theme,setTheme]=useState('light')
  const [size,setSize]=useState('normal')
  const [signedIn,setSignedIn]=useState(false)
  const accountLabel=t(signedIn?'navAccount':'navLogin')
  const hasContactNumbers=!!(data.clinic.primaryContact||data.clinic.secondaryContact)
  const [bookingStep,setBookingStep]=useState<Word>('step1')
  const helpButton=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    let active=true
    void api<{viewer:Viewer|null}>('me').then(({viewer})=>{
      if(active)setSignedIn(!!viewer)
    }).catch(()=>undefined)
    return ()=>{active=false}
  },[lang,page])
  useEffect(()=>{
    if(page==='guest'&&/^#[a-f0-9]{64}$/.test(location.hash))setFragment(location.hash)
    preference('lang',lang)
    document.cookie='intimacare_lang='+lang+'; Path=/; SameSite=Lax; Max-Age=31536000'+(location.protocol==='https:'?'; Secure':'')
    setTheme(preference('theme')??'light')
    setSize(preference('size')??'normal')
    setOffer(page===''&&!preference('tour'))
    if('serviceWorker' in navigator)void navigator.serviceWorker.register('/sw.js').catch(()=>undefined)
  },[lang,page])
  useEffect(()=>{
    document.documentElement.dataset.theme=theme
    document.documentElement.dataset.text=size
  },[theme,size])
  async function tour(){
    setHelp(false);setOffer(false);preference('tour','seen')
    const {driver}=await import('driver.js')
    await import('driver.js/dist/driver.css')
    const bookingSteps:Record<string,[string,Word][]>={
      step1:[['#booking-name','guideName'],['#booking-mobile','guideMobile'],['#booking-next','guideNext']],
      step2:[['#booking-date','step2'],['#booking-time','step2'],['#booking-next','guideNext']],
      step3:[['#booking-fields','step3'],['#booking-next','guideSubmit']]
    }
    const contactSteps:[string,Word][]=hasContactNumbers?
      [['#primaryContact','guideContact'],['#secondaryContact','guideContact']]:[['#contact-heading','contactNumbersPending']]
    const targets:[string,Word][]=page==='book'?(bookingSteps[bookingStep]??[]):page==='contact'?contactSteps:
      [['#hero-book','tourHome'],['#language','tourNav'],['#help-button','tourHelp']]
    if(!targets.some(([selector])=>document.querySelector(selector)))targets.push(['#help-button','tourHelp'])
    driver({
      showProgress:true,allowClose:true,allowKeyboardControl:true,animate:!matchMedia('(prefers-reduced-motion: reduce)').matches,
      nextBtnText:t('next'),prevBtnText:t('prev'),doneBtnText:t('finish'),progressText:'{{current}} / {{total}}',
      onPopoverRender:popover=>popover.closeButton.setAttribute('aria-label',t('tourSkip')),
      onDestroyed:()=>helpButton.current?.focus(),
      steps:targets.filter(([selector])=>document.querySelector(selector)).map(([element,word])=>({element,popover:{description:t(word)}}))
    }).drive()
  }
  const onHelp=(value:boolean)=>{setHelp(value);if(!value)requestAnimationFrame(()=>helpButton.current?.focus())}
  const isPublic=(publicRoutes as readonly string[]).includes(page)||!privateRoutes.includes(page)
  let view:ReactNode
  if(isPublic)view=<Public data={data}/>
  else if(page==='dashboard')view=<Dashboard data={data}/>
  else view=<Private data={data} guide={setBookingStep}/>
  return <>
    <a className="skip-link" href="#main">{t('skipMain')}</a>
    <header className="site-header"><div className="wrap header-row">
      <Logo lang={lang}/>
      <nav className={menu?'main-nav expanded':'main-nav'} aria-label={t('menu')} id="main-menu">{nav.map(route=><a aria-current={(route==='home'?'':route)===page?'page':undefined} key={route} href={url(lang,route==='home'?'':route)}>{t(route)}</a>)}</nav>
      <div className="header-actions">
        <div id="language" className="languages"><a href={url('en',page)+fragment} hrefLang="en" lang="en" aria-label="English" aria-current={lang==='en'?'true':undefined}>EN</a><a href={url('hi',page)+fragment} hrefLang="hi" lang="hi" aria-current={lang==='hi'?'true':undefined}>हिन्दी</a></div>
        <a className="button outline account" href={url(lang,signedIn?'portal':'login')}><UserRound size={20} aria-hidden="true"/><span>{accountLabel}</span></a>
        <span className="header-book"><BookLink lang={lang}/></span>
        <button className="icon-button menu-toggle" aria-controls="main-menu" aria-expanded={menu} aria-label={t('menu')} onClick={()=>setMenu(!menu)}>{menu?<X size={24}/>:<Menu size={24}/>}</button>
      </div>
    </div></header>
    <main id="main" tabIndex={-1}><Suspense fallback={<div className="wrap section" role="status"><div className="skeleton"/><p>{t('sending')}</p></div>}>{view}</Suspense></main>
    {offer&&<aside className="wrap mobile-tour"><button className="text-link" onClick={()=>void tour()}>{t('tour')}</button><button className="text-link" onClick={()=>{setOffer(false);preference('tour','skipped')}}>{t('tourSkip')}</button></aside>}
    <Footer data={data}/>
    <div className="help-dock">
      {offer&&<div className="help-offer"><p>{t('tourOffer')}</p><div className="actions"><button className="button primary" onClick={()=>void tour()}>{t('tour')}</button><button className="button outline" onClick={()=>{setOffer(false);preference('tour','skipped')}}>{t('tourSkip')}</button></div></div>}
      <button id="help-button" ref={helpButton} className="help-button" aria-label={t('help')} onClick={()=>{setOffer(false);setHelpOpened(true);setHelp(true)}}><CircleHelp size={22}/></button>
    </div>
    {helpOpened&&<Suspense fallback={null}><Help
      lang={lang} open={help} change={onHelp}
      size={size} setSize={value=>{setSize(value);preference('size',value)}}
      theme={theme} setTheme={value=>{setTheme(value);preference('theme',value)}}
      tour={()=>void tour()}
    /></Suspense>}
    <nav className="mobile-nav" aria-label={t('menu')}>
      <a href={url(lang)}><House size={20}/>{t('home')}</a>
      <a href={url(lang,'contact')}><Phone size={20}/>{t('contact')}</a>
      <a className="mobile-book" href={url(lang,'book')}><CalendarDays size={20}/>{t('book')}</a>
      <a href={url(lang,signedIn?'portal':'login')}><UserRound size={20} aria-hidden="true"/>{accountLabel}</a>
    </nav>
  </>
}
