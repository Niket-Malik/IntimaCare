import { useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGrid from '@fullcalendar/daygrid'
import timeGrid from '@fullcalendar/timegrid'
import hi from '@fullcalendar/core/locales/hi'
import { hhmm, type Appointment, type Lang } from '../../shared/clinic'
import { api } from './client'
import { Notice } from './ui'
import { tr } from './words'

export default function Calendar({lang}:{lang:Lang}){
  const [error,setError]=useState('')
  return <div className="card calendar"><Notice lang={lang} error={error}/><FullCalendar
    plugins={[dayGrid,timeGrid]} locales={[hi]} locale={lang} timeZone="UTC"
    initialView={matchMedia('(max-width: 650px)').matches?'timeGridDay':'dayGridMonth'}
    headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek,timeGridDay'}}
    buttonText={{today:tr(lang,'today'),month:tr(lang,'month'),week:tr(lang,'week'),day:tr(lang,'day')}}
    height="auto" firstDay={1} allDaySlot={false}
    events={async(info,success,failure)=>{
      try{
        setError('')
        const all:Appointment[]=[]
        const query=new URLSearchParams({from:info.startStr.slice(0,10),to:info.endStr.slice(0,10)})
        let more=true
        while(more){
          query.set('offset',String(all.length))
          const result=await api<{items:Appointment[];more:boolean}>('doctor/appointments?'+query)
          all.push(...result.items);more=result.more
        }
        success(all.map(a=>({id:a.id,title:a.name+' · '+tr(lang,a.state),start:a.date+'T'+hhmm(a.start)+':00Z',end:a.end===1440?new Date(Date.parse(a.date)+86400000).toISOString():a.date+'T'+hhmm(a.end)+':00Z',className:a.state})))
      } catch(cause){setError((cause as Error).message);failure(cause as Error)}
    }}
  /></div>
}
