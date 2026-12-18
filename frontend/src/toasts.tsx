import {useEffect,useSyncExternalStore} from 'react'
import {AlertCircle,CheckCircle2,Info,X} from 'lucide-react'
import {tr,type Word} from './words'
import type {Lang} from '../../shared/clinic'

type Toast={id:number;message:Word;kind:'success'|'error'|'info'}
let current:Toast|null=null,sequence=0
const listeners=new Set<()=>void>()
const subscribe=(listener:()=>void)=>{listeners.add(listener);return ()=>{listeners.delete(listener)}}
const snapshot=()=>current
const serverSnapshot=()=>null
function dismiss(){current=null;listeners.forEach(listener=>listener())}
export function notify(message:Word,kind:Toast['kind']='info'){
  if(current?.message===message&&current.kind===kind)return
  current={id:++sequence,message,kind};listeners.forEach(listener=>listener())
}
export function StatusToast({message,kind='success'}:{message:Word|'';kind?:Toast['kind']}){
  useEffect(()=>{if(message)notify(message,kind)},[message,kind])
  return null
}
export function ToastViewport({lang}:{lang:Lang}){
  const toast=useSyncExternalStore(subscribe,snapshot,serverSnapshot)
  useEffect(()=>{if(!toast)return;const timer=setTimeout(dismiss,5000);return ()=>clearTimeout(timer)},[toast?.id])
  if(!toast)return null
  const Icon=toast.kind==='error'?AlertCircle:toast.kind==='success'?CheckCircle2:Info
  return <div className="toast-region"><div key={toast.id} className={'toast toast-'+toast.kind}>
    <div className="toast-message" role={toast.kind==='error'?'alert':'status'} aria-atomic="true"><Icon size={22} aria-hidden="true"/><span>{tr(lang,toast.message)}</span></div>
    <button type="button" className="icon-button" aria-label={tr(lang,'close')} onClick={dismiss}><X size={20} aria-hidden="true"/></button>
  </div></div>
}
