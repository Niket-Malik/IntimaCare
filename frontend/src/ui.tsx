import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AlertCircle, Eye, EyeOff, X } from 'lucide-react'
import { tr, errorWord } from './words'
import type { Lang } from '../../shared/clinic'
import {notify} from './toasts'

export function Notice({lang,error}:{lang:Lang;error:string}) {
  const inline=['invalid','mismatch','captcha','schedule','consentChanged'].includes(error)
  useEffect(()=>{if(error&&!inline)notify(errorWord(error),'error')},[error,inline])
  if(!error||!inline)return null
  return <p className="notice error" role="alert"><AlertCircle size={19}/>{tr(lang,errorWord(error))}</p>
}
export function Field({label,children}:{label:string;children:ReactNode}) {
  return <label className="field"><span>{label}</span>{children}</label>
}
export function Password({lang,label,autoComplete}:{lang:Lang;label:string;autoComplete:string}) {
  const [show,setShow]=useState(false)
  return <Field label={label}><span className="password-input">
    <input type={show?'text':'password'} name={label===tr(lang,'confirmPassword')?'confirmation':'password'} autoComplete={autoComplete} required maxLength={128}/>
    <button type="button" className="icon-button" onClick={()=>setShow(!show)} aria-label={tr(lang,show?'hidePassword':'showPassword')}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button>
  </span></Field>
}
export function Modal({open,change,title,lang,children}:{open:boolean;change:(open:boolean)=>void;title:string;lang:Lang;children:ReactNode}){
  return <Dialog.Root open={open} onOpenChange={change}><Dialog.Portal><Dialog.Overlay className="dialog-overlay"/><Dialog.Content className="dialog" aria-describedby={undefined}><div className="dialog-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close asChild><button type="button" className="icon-button" aria-label={tr(lang,'close')}><X size={22}/></button></Dialog.Close></div>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>
}
export function Confirm({lang,title,action,children}:{lang:Lang;title:string;action:()=>void;children:ReactNode}){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  return <><button className="button outline" ref={trigger} onClick={()=>setOpen(true)}>{children}</button><Modal open={open} change={next=>{setOpen(next);if(!next)requestAnimationFrame(()=>trigger.current?.focus())}} title={title} lang={lang}>
    <div className="actions"><button className="button outline" onClick={()=>{setOpen(false);trigger.current?.focus()}}>{tr(lang,'keep')}</button><button className="button primary" onClick={()=>{setOpen(false);action()}}>{children}</button></div>
  </Modal></>
}
type Widget={render:(node:HTMLElement,opts:Record<string,unknown>)=>string;remove:(id:string)=>void}
const getWidget=()=>(window as Window&{turnstile?:Widget}).turnstile
let widgetScript:Promise<void>|undefined
export function Captcha({siteKey,lang,onToken,reset}:{siteKey?:string;lang:Lang;onToken:(s:string)=>void;reset:number}){
  const container=useRef<HTMLDivElement>(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    if(!siteKey)return
    let disposed=false,id:string|undefined
    widgetScript??=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async=true
      script.onload=()=>resolve()
      script.onerror=()=>{script.remove();widgetScript=undefined;reject(new Error('captcha'))}
      document.head.appendChild(script)
    })
    void widgetScript.then(()=>{
      const widget=getWidget()
      if(disposed||!container.current)return
      if(!widget){setFailed(true);return}
      id=widget.render(container.current,{sitekey:siteKey,language:lang,size:'flexible',callback:onToken,'expired-callback':()=>onToken(''),'error-callback':()=>{onToken('');setFailed(true)}})
    }).catch(()=>{if(!disposed)setFailed(true)})
    return ()=>{disposed=true;if(id)getWidget()?.remove(id);onToken('')}
  },[siteKey,lang,onToken,reset])
  return siteKey?<><div ref={container}/>{failed&&<Notice lang={lang} error="captcha"/>}</>:null
}
export const formData=(event:FormEvent<HTMLFormElement>)=>Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string,string>

