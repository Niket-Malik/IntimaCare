import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe,it,expect } from 'vitest'

describe('service worker notifications',()=>{
  it('shows localized private text and opens only an internal authorized route',async()=>{
    const handlers:Record<string,(event:unknown)=>void>={}
    const shown:{title:string;options:{body:string;icon:string;data:{url:string}}}[]=[]
    const opened:string[]=[]
    const worker={
      addEventListener:(type:string,handler:(event:unknown)=>void)=>{handlers[type]=handler},
      registration:{getNotifications:async()=>[],showNotification:async(title:string,options:typeof shown[number]['options'])=>{shown.push({title,options})}},
      clients:{openWindow:async(url:string)=>{opened.push(url)}},
    }
    runInNewContext(readFileSync('frontend/public/sw.js','utf8'),{self:worker})
    async function push(data:unknown){
      let completion:Promise<unknown>|undefined
      handlers.push({data:{json:()=>data},waitUntil:(task:Promise<unknown>)=>{completion=task}})
      await completion
    }
    const target='/en/dashboard#appointment='+'a'.repeat(64)
    await push({kind:'new',lang:'en',url:target,event:'new:test'})
    expect(shown[0].title).toBe('IntimaYucare - New Appointment')
    expect(shown[0].options.body).toBe('A new appointment request has been received. Tap to review.')
    expect(shown[0].options.icon).toBe('/icon-192.png?v=2')
    let click:Promise<unknown>|undefined
    handlers.notificationclick({notification:{close:()=>{},data:{url:target}},waitUntil:(task:Promise<unknown>)=>{click=task}})
    await click
    expect(opened).toEqual([target])
    await push({kind:'new',lang:'hi',url:'https://attacker.example/'})
    expect(shown[1].title).toBe('IntimaYucare - नया अपॉइंटमेंट')
    expect(shown[1].options.data.url).toBe('/en/portal')
    await push({kind:'accepted',lang:'en',url:'/en/portal'})
    expect(shown[2].options.body).toContain('accepted')
    await push({kind:'declined',lang:'hi',url:'/hi/portal'})
    expect(shown[3].options.body).toContain('अस्वीकार')
  })
})
