import { useEffect, useState } from 'react'
import type { Bootstrap } from '../../shared/clinic'
import { api } from './client'
import { Notice } from './ui'
import { tr, type Word } from './words'
import { pushError } from './push-errors'
import {StatusToast} from './toasts'

export default function DoctorNotifications({data}:{data:Bootstrap}){
  const t=(word:Word)=>tr(data.lang,word)
  const [permission,setPermission]=useState<string>('default')
  const [supported,setSupported]=useState(false)
  const [subscribed,setSubscribed]=useState(false)
  const [configured,setConfigured]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  useEffect(()=>{
    const available=window.isSecureContext&&'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator
    setSupported(available)
    if(!available)return
    let active=true
    const refresh=()=>{
      if(active)setPermission(Notification.permission)
    }
    refresh()
    window.addEventListener('focus',refresh)
    void navigator.serviceWorker.ready.then(async registration=>{
      const subscription=await registration.pushManager.getSubscription()
      const status=await api<{configured:boolean;subscribed:boolean;lang?:string}>('push/status',{endpoint:subscription?.endpoint??null})
      if(!active)return
      setConfigured(status.configured)
      setSubscribed(status.subscribed&&!!subscription)
      if(subscription&&status.subscribed&&status.lang!==data.lang){
        await api('push',{...subscription.toJSON(),lang:data.lang},'PUT')
      }
    }).catch(()=>{if(active)setError('unavailable')})
    return ()=>{active=false;window.removeEventListener('focus',refresh)}
  },[data.lang])
  async function enable(){
    setBusy(true);setError('');setMessage('')
    try{
      // Permission must be requested directly from this click, including on iOS.
      const allowed=await Notification.requestPermission()
      setPermission(allowed)
      if(allowed!=='granted')return
      const registration=await navigator.serviceWorker.ready
      const current=await registration.pushManager.getSubscription()
      const key=Uint8Array.from(atob(data.pushKey!.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
      const subscription=current??await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
      try{await api('push',{...subscription.toJSON(),lang:data.lang},'PUT')}
      catch(cause){if(!current)await subscription.unsubscribe();throw cause}
      setSubscribed(true)
    }catch(cause){setError(pushError(cause))}
    finally{setBusy(false)}
  }
  async function disable(){
    setBusy(true);setError('');setMessage('')
    try{
      const registration=await navigator.serviceWorker.ready
      const subscription=await registration.pushManager.getSubscription()
      if(subscription){
        await api('push/disable',{endpoint:subscription.endpoint})
        await subscription.unsubscribe()
      }
      setSubscribed(false)
    }catch(cause){setError((cause as Error).message)}
    finally{setBusy(false)}
  }
  async function test(){
    setBusy(true);setError('');setMessage('')
    try{
      const registration=await navigator.serviceWorker.ready
      const subscription=await registration.pushManager.getSubscription()
      if(!subscription){setSubscribed(false);return}
      const result=await api<{sent:number;failed:number}>('doctor/push/test',{endpoint:subscription.endpoint})
      setMessage(result.sent?'pushTestQueued':'pushTestFailed')
    }catch(cause){setError((cause as Error).message)}
    finally{setBusy(false)}
  }
  return <section className="card stack" aria-label={t('notifications')}>
    <h2>{t('notifications')}</h2>
    <p>{t('pushPermission')} {t(permission==='granted'?'pushGranted':permission==='denied'?'pushDenied':'pushDefault')}</p>
    <p>{t('pushDeviceStatus')} {t(subscribed?'pushSubscribed':'pushUnsubscribed')}</p>
    {!supported&&<p>{t('pushUnsupported')}</p>}
    {supported&&!configured&&<p>{t('pushNotConfigured')}</p>}
    <div className="actions">
      {subscribed?<button className="button outline" disabled={busy} onClick={()=>void disable()}>{t('pushDisable')}</button>:
        <button className="button primary" disabled={busy||!supported||!configured||!data.pushKey||permission==='denied'} onClick={()=>void enable()}>{t('pushDoctorEnable')}</button>}
      <button className="button outline" disabled={busy||!subscribed||permission!=='granted'} onClick={()=>void test()}>{t('pushTest')}</button>
    </div>
    <p>{t('pushInstallHelp')}</p>
    <Notice lang={data.lang} error={error}/>
    {busy&&<p role="status">{t('sending')}</p>}
    <StatusToast message={message as Word|''} kind={message==='pushTestFailed'?'error':'info'}/>
  </section>
}
