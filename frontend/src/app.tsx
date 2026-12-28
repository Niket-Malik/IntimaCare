import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { CalendarDays, CircleHelp, House, Menu, Phone, Stethoscope, HeartPulse, Clock, CircleHelp as FAQIcon, History, Bell, UserRound, X } from 'lucide-react'
import { publicRoutes, type Bootstrap, type Viewer } from '../../shared/clinic'
import { api, preference } from './client'
import { Footer, Logo, Public, url } from './public'
import { tr, type Word } from './words'
import {ToastViewport} from './toasts'

const Help = lazy(()=>import('./help'))
const Private = lazy(()=>import('./private'))
const Dashboard = lazy(()=>import('./dashboard'))
const headerRoutes=['home','doctor','services','hours','contact','book'] as const
const drawerRoutes=[...headerRoutes,'faq'] as const
export const privateRoutes=['book','login','doctor-login','portal','dashboard','guest','setup']
export function App({data}:{data:Bootstrap}){
  const {lang,page}=data
  const t=(key:Word)=>tr(lang,key)
  const [menu,setMenu]=useState(false)
  const drawer=useRef<HTMLDialogElement>(null)
  const menuDestination=useRef<string|undefined>(undefined)
  function closeMenu(destination?:string){
    menuDestination.current=destination
    if(history.state?.intimayucareDrawer)history.back()
    else setMenu(false)
  }
  useEffect(()=>{
    if(!menu)return
    const dialog=drawer.current
    if(!dialog)return
    const previousOverflow=document.documentElement.style.overflow
    document.documentElement.style.overflow='hidden'
    dialog.showModal()
    history.pushState({...history.state,intimayucareDrawer:true},'')
    const dismiss=()=>{
      dialog.close()
      setMenu(false)
      const destination=menuDestination.current
      menuDestination.current=undefined
      if(destination)location.assign(destination)
    }
    window.addEventListener('popstate',dismiss)
    return ()=>{
      dialog.close()
      document.documentElement.style.overflow=previousOverflow
      window.removeEventListener('popstate',dismiss)
    }
  },[menu])
  const [fragment,setFragment]=useState('')
  const [help,setHelp]=useState(false)
  const [helpOpened,setHelpOpened]=useState(false)
  const [offer,setOffer]=useState(false)
  const [theme,setTheme]=useState('light')
  const [size,setSize]=useState('normal')
  const [viewer,setViewer]=useState<Viewer|null>(null)
  const signedIn=!!viewer
  const accountLabel=viewer?.name.trim().split(/\s+/u)[0]||t(signedIn?'navAccount':'navLogin')
  const header=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!header.current)return
    const element=header.current
    const observer=new ResizeObserver(()=>document.documentElement.style.setProperty('--header-height',element.getBoundingClientRect().height+'px'))
    observer.observe(element)
    return ()=>{observer.disconnect();document.documentElement.style.removeProperty('--header-height')}
  },[])
  const hasContactNumbers=!!(data.clinic.primaryContact||data.clinic.secondaryContact)
  useEffect(()=>{
    const row=header.current?.querySelector<HTMLElement>('.header-row')
    const brand=row?.querySelector<HTMLElement>('.brand'),actions=row?.querySelector<HTMLElement>('.header-actions'),nav=row?.querySelector<HTMLElement>('.main-nav')
    if(!row||!brand||!actions||!nav)return
    const links=Array.from(nav.children) as HTMLElement[]
    // Measure the real translated labels and controls, including text-size changes.
    const measure=()=>{
      const gap=parseFloat(getComputedStyle(row).columnGap)||0
      const linkGap=parseFloat(getComputedStyle(nav).columnGap)||0
      const required=links.reduce((width,link)=>width+link.getBoundingClientRect().width,0)+linkGap*(links.length-1)
      const available=row.clientWidth-brand.getBoundingClientRect().width-actions.getBoundingClientRect().width-2*gap
      const layout=matchMedia('(min-width:768px)').matches&&required+1<=available?'first':'second'
      if(row.dataset.navRow!==layout)row.dataset.navRow=layout
    }
    const observer=new ResizeObserver(measure)
    for(const element of [row,brand,actions,nav,...links])observer.observe(element)
    document.fonts.addEventListener('loadingdone',measure)
    measure()
    return ()=>{observer.disconnect();document.fonts.removeEventListener('loadingdone',measure)}
  },[lang])
  const [bookingStep,setBookingStep]=useState<Word>('step1')
  const helpButton=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    let active=true
    void api<{viewer:Viewer|null}>('me').then(({viewer})=>{
      if(active)setViewer(viewer)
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
      [['#hero-book','tourHome'],['.menu-toggle','tourNav'],['#help-button','tourHelp']]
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
    <header ref={header} className="site-header"><div className="wrap header-row">
      <Logo lang={lang}/>
      <nav className="main-nav" aria-label={t('menu')} id="main-menu">{headerRoutes.map(route=><a aria-current={(route==='home'?'':route)===page?'page':undefined} key={route} href={url(lang,route==='home'?'':route)}>{t(route)}</a>)}</nav>
      <div className="header-actions">
        <a className="button outline account" href={url(lang,signedIn?'portal':'login')} title={viewer?.name} aria-label={viewer?.name}><UserRound size={20} aria-hidden="true"/><span>{accountLabel}</span></a>

        <button className="icon-button menu-toggle" aria-controls="mobile-menu" aria-expanded={menu} aria-label={t('menu')} onClick={()=>setMenu(!menu)}>{menu?<X size={24}/>:<Menu size={24}/>}</button>
      </div>
    </div></header>
    <ToastViewport lang={lang}/>
    <dialog ref={drawer} className="mobile-drawer" aria-labelledby="drawer-title" onCancel={event=>{event.preventDefault();closeMenu()}} onClick={event=>{if(event.target===event.currentTarget)closeMenu()}}>
      <div className="drawer-heading"><h2 id="drawer-title">{t('menu')}</h2><button autoFocus className="icon-button" aria-label={t('close')} onClick={()=>closeMenu()}><X size={24} aria-hidden="true"/></button></div>
      <nav id="mobile-menu" aria-label={t('menu')} onClick={event=>{
        const link=(event.target as Element).closest('a')
        if(link&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();closeMenu(link.href)}
      }}>
        {drawerRoutes.map(route=>{const Icon=({home:House,doctor:Stethoscope,services:HeartPulse,hours:Clock,contact:Phone,book:CalendarDays,faq:FAQIcon})[route];return <a key={route} href={url(lang,route==='home'?'':route)} aria-current={(route==='home'?'':route)===page?'page':undefined}><Icon size={22} aria-hidden="true"/><span>{t(route)}</span></a>})}
        {viewer?.role!=='doctor'&&<div className="patient-shortcuts">{(['history','notifications'] as const).map(section=>{const Icon=section==='history'?History:Bell;return <a key={section} href={url(lang,signedIn?'portal':'login')+'#'+section}><Icon size={22} aria-hidden="true"/><span>{t(section==='history'?'historyShortcut':'notificationsShortcut')}</span></a>})}</div>}
        <div id="language" className="languages"><a href={url('en',page)+fragment} hrefLang="en" lang="en" aria-current={lang==='en'?'true':undefined}>English</a><a href={url('hi',page)+fragment} hrefLang="hi" lang="hi" aria-current={lang==='hi'?'true':undefined}>हिन्दी</a></div>
      </nav>
    </dialog>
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
      {([['','home',House],['doctor','doctor',Stethoscope],['services','services',HeartPulse],['contact','contact',Phone],['book','book',CalendarDays]] as const).map(([route,label,Icon])=><a key={route} className={route==='book'?'mobile-book':undefined} href={url(lang,route)} aria-current={page===route?'page':undefined}><Icon size={20} aria-hidden="true"/><span>{t(label)}</span></a>)}
    </nav>
  </>
}
