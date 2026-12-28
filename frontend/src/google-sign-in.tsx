import { useEffect, useState, type FormEvent } from 'react'
import { LockKeyhole } from 'lucide-react'
import type { Bootstrap } from '../../shared/clinic'
import { api } from './client'
import { Notice } from './ui'
import { tr, type Word } from './words'
import { url } from './public'

const callbackErrors=new Set(['googleFailed','googleCancelled','googleUnavailable'])

export default function GoogleSignIn({data:{lang}}:{data:Bootstrap}){
  const t=(key:Word)=>tr(lang,key)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    const address=new URL(location.href)
    try{
      if(['#history','#notifications'].includes(address.hash))sessionStorage.setItem('intimacare-account-section',address.hash)
      else if(!address.searchParams.has('google'))sessionStorage.removeItem('intimacare-account-section')
    }catch{}
    const result=address.searchParams.get('google')
    if(!result||!callbackErrors.has(result))return
    setError(result)
    address.searchParams.delete('google')
    history.replaceState(null,'',address)
  },[])
  async function start(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(busy)return
    setBusy(true)
    setError('')
    try{
      const {url:destination}=await api<{url:string}>('auth/google/start',{lang})
      window.location.assign(destination)
    }catch(cause){
      setError((cause as Error).message)
      setBusy(false)
    }
  }
  return <section className="wrap section narrow"><div className="card form-card">
    <span className="icon-tile"><LockKeyhole size={24}/></span><h1>{t('login')}</h1>
    <p className="auth-intro">{t('loginIntro')}</p>
    <form className="stack" onSubmit={start}>
      <Notice lang={lang} error={error}/>
      <button className="google-sign-in" disabled={busy}><img src="/google-sign-in.png" alt="" width="18" height="18"/>{t('googleContinue')}</button>
      {busy&&<p role="status">{t('sending')}</p>}
    </form>
    <div className="auth-alternative"><p>{t('loginGuest')}</p><a className="button outline" href={url(lang,'book')}>{t('book')}</a></div>
  </div></section>
}
