import {useEffect,useRef,useState} from 'react'
import type {Bootstrap} from '../../shared/clinic'
import {api} from './client'
import {tr} from './words'
import {notify} from './toasts'
import {pushError} from './push-errors'
import {errorWord} from './words'

async function registration(){
  let timer:ReturnType<typeof setTimeout>|undefined
  try{return await Promise.race([navigator.serviceWorker.ready,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('pushWorkerUnavailable')),12000)})])}
  finally{clearTimeout(timer)}
}
function notificationError(cause:unknown){
  const code=pushError(cause)
  return code==='pushPermissionRequired'&&/Android/i.test(navigator.userAgent)&&matchMedia('(display-mode: standalone)').matches?'pushAppPermissionRequired':code
}
// Confirmation only reads device/account state. Permission and subscription changes
// remain exclusively behind the existing Account notification controls.
export function BookingNotificationStatus({data}:{data:Bootstrap}){
  const [state,setState]=useState<'checking'|'enabled'|'disabled'|'unknown'>('checking')
  useEffect(()=>{
    let active=true,checking=false
    const refresh=async()=>{
      if(checking)return
      const available=isSecureContext&&'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator
      if(!available||Notification.permission!=='granted'){setState('disabled');return}
      checking=true;setState('checking')
      try{
        const device=await (await registration()).pushManager.getSubscription()
        const result=device?await api<{subscribed:boolean}>('push/status',{endpoint:device.endpoint}):null
        if(active)setState(result?.subscribed&&Notification.permission==='granted'?'enabled':'disabled')
      }catch{if(active)setState('unknown')}
      finally{checking=false}
    }
    const foreground=()=>{if(document.visibilityState==='visible')void refresh()}
    void refresh()
    window.addEventListener('focus',foreground)
    document.addEventListener('visibilitychange',foreground)
    return ()=>{active=false;window.removeEventListener('focus',foreground);document.removeEventListener('visibilitychange',foreground)}
  },[data.lang])
  const t=(key:Parameters<typeof tr>[1])=>tr(data.lang,key)
  return <div className="stack" aria-busy={state==='checking'}>
    <p role="status">{t(state==='checking'?'sending':state==='enabled'?'bookingNotificationsEnabled':state==='unknown'?'bookingNotificationsUnknown':'pushOptional')}</p>
    {(state==='disabled'||state==='unknown')&&<a className="button outline" href={'/'+data.lang+'/portal#notifications'}>{t(state==='disabled'?'bookingEnableNotifications':'notificationsShortcut')}</a>}
  </div>
}
export default function PatientNotifications({data}:{data:Bootstrap}){
  const t=(key:Parameters<typeof tr>[1])=>tr(data.lang,key)
  const [supported,setSupported]=useState(false),[configured,setConfigured]=useState<boolean|null>(null),[subscribed,setSubscribed]=useState(false)
  const [permission,setPermission]=useState<NotificationPermission>('default'),[busy,setBusy]=useState(true)
  const flight=useRef(false)
  useEffect(()=>{
    let active=true
    const available=isSecureContext&&'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator
    setSupported(available)
    if(!available){setBusy(false);return}
    let checking=false
    const refresh=async()=>{
      if(checking||flight.current)return
      checking=true;setBusy(true)
      setPermission(Notification.permission)
      try{
        const device=await (await registration()).pushManager.getSubscription()
        const state=await api<{configured:boolean;subscribed:boolean}>('push/status',{endpoint:device?.endpoint??null})
        if(active){setConfigured(state.configured&&!!data.pushKey);setSubscribed(state.subscribed&&!!device&&Notification.permission==='granted')}
      }catch(cause){if(active)notify(errorWord(notificationError(cause)),'error')}
      finally{checking=false;if(active)setBusy(false)}
    }
    const foreground=()=>{if(document.visibilityState==='visible')void refresh()}
    void refresh()
    window.addEventListener('focus',foreground)
    document.addEventListener('visibilitychange',foreground)
    return ()=>{active=false;window.removeEventListener('focus',foreground);document.removeEventListener('visibilitychange',foreground)}
  },[data.lang,data.pushKey])
  async function toggle(){
    if(flight.current)return
    flight.current=true;setBusy(true)
    try{
      if(!supported)throw new Error('pushUnsupported')
      if(!data.pushKey||configured===false)throw new Error('pushNotConfigured')
      if(!subscribed){
        const allowed=Notification.permission==='granted'?'granted':await Notification.requestPermission()
        setPermission(allowed)
        if(allowed!=='granted')throw new Error(allowed==='denied'?'pushPermissionRequired':'pushPermissionDismissed')
      }
      const worker=await registration(),current=await worker.pushManager.getSubscription()
      const status=await api<{configured:boolean;subscribed:boolean}>('push/status',{endpoint:current?.endpoint??null})
      setConfigured(status.configured)
      if(!status.configured)throw new Error('pushNotConfigured')
      if(subscribed){
        if(current){
          await api('push/disable',{endpoint:current.endpoint})
          setSubscribed(false)
          if(!await current.unsubscribe())throw new Error('pushStateInvalid')
        }
        setSubscribed(false);notify('pushDisabled','success')
      }else{
        const text=data.pushKey!.replaceAll('-','+').replaceAll('_','/')
        const key=Uint8Array.from(atob(text.padEnd(Math.ceil(text.length/4)*4,'=')),c=>c.charCodeAt(0))
        if(key.length!==65||key[0]!==4)throw new Error('pushKeyInvalid')
        const existingKey=current?.options?.applicationServerKey
        if(existingKey){
          const bytes=new Uint8Array(existingKey)
          if(bytes.length!==key.length||bytes.some((byte,index)=>byte!==key[index]))throw new Error('pushStateInvalid')
        }
        const device=current??await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
        try{await api('push',{...device.toJSON(),lang:data.lang},'PUT')}
        catch(cause){if(!current)await device.unsubscribe().catch(()=>false);throw cause}
        const state=await api<{subscribed:boolean}>('push/status',{endpoint:device.endpoint})
        if(!state.subscribed)throw new Error('pushServerError')
        worker.active?.postMessage({type:'language',lang:data.lang})
        setSubscribed(true);notify('pushEnabled','success')
      }
    }catch(cause){notify(errorWord(notificationError(cause)),'error')}
    finally{flight.current=false;setBusy(false)}
  }
  return <div className="stack" aria-busy={busy}>
    <p>{t('pushPermission')} {t(permission==='granted'?'pushGranted':permission==='denied'?'pushDenied':'pushDefault')}</p>
    <p>{t('pushDeviceStatus')} {t(subscribed?'pushSubscribed':'pushUnsubscribed')}</p>
    {!supported&&<p>{t('pushUnsupported')}</p>}
    {supported&&(configured===false||!data.pushKey)&&!busy&&<p>{t('pushNotConfigured')}</p>}
    <button className="button outline" disabled={busy||!supported||configured===false||!data.pushKey} onClick={()=>void toggle()}>{t(subscribed?'pushDisable':'pushEnable')}</button>
    {busy&&<p role="status">{t('sending')}</p>}
    <p>{t('pushInstallHelp')}</p>
  </div>
}
