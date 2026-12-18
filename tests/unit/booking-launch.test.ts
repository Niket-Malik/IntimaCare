import { describe,it,expect } from 'vitest'
import { api } from '../../backend/api'
import type { Env } from '../../backend/db'

describe('restricted production review',()=>{
  it('blocks both guest and signed-in patient submissions before appointment writes',async()=>{
    const origin='https://intimacare-clinic.pages.dev'
    for(const signedIn of [false,true]){
      let lookups=0
      const env={PUBLIC_ORIGIN:origin,BOOKING_ENABLED:'no',DB:{prepare:()=>{
        lookups++
        return {bind(){return this},first:async()=>({id:'fixture',role:'patient',name:'Fixture Patient'})}
      }}} as unknown as Env
      const headers:Record<string,string>={Origin:origin,'Content-Type':'application/json'}
      if(signedIn)headers.Cookie='__Host-intimacare='+'a'.repeat(64)
      const response=await api.fetch(new Request(origin+'/book',{method:'POST',headers,body:'{}'}),env)
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({error:'unavailable'})
      expect(lookups).toBe(signedIn?1:0)
    }
  })
})
