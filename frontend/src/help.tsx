import type { Lang } from '../../shared/clinic'
import { Field, Modal } from './ui'
import { tr, type Word } from './words'

type Props={
  lang:Lang; open:boolean; change:(open:boolean)=>void
  size:string; setSize:(size:string)=>void; theme:string; setTheme:(theme:string)=>void
  tour:()=>void
}
export default function Help(props:Props){
  const {lang,open,change,size,setSize,theme,setTheme,tour}=props
  const t=(key:Word)=>tr(lang,key)
  return <Modal open={open} change={change} title={t('help')} lang={lang}>
    <div className="stack">
      <Field label={t('textSize')}><select value={size} onChange={e=>setSize(e.target.value)}>{(['normal','large','largest'] as const).map(k=><option value={k} key={k}>{t(k)}</option>)}</select></Field>
      <Field label={t('theme')}><select value={theme} onChange={e=>setTheme(e.target.value)}>{(['light','dark','contrast'] as const).map(k=><option value={k} key={k}>{t(k)}</option>)}</select></Field>
      <button className="button outline" onClick={tour}>{t('tour')}</button>
    </div>
  </Modal>
}
