import {readFileSync} from 'node:fs'
import {createInstance} from 'i18next'
import {describe,it,expect} from 'vitest'
import {tr,errorWord,type Word} from '../../frontend/src/words'

const source=readFileSync(new URL('../../frontend/src/words.ts',import.meta.url),'utf8')
const catalog=source.match(/const text=`([\s\S]*?)`\r?\n/)! [1]
const rows=catalog.split(/\r?\n/).map(row=>row.split('|'))
const reference=createInstance()
void reference.init({resources:{
  en:{translation:Object.fromEntries(rows.map(([key,en])=>[key,en]))},
  hi:{translation:Object.fromEntries(rows.map(([key,,hi])=>[key,hi]))},
},lng:'en',fallbackLng:'en',initAsync:false,interpolation:{escapeValue:false}})

describe('cached bilingual labels',()=>{
  it('preserves every label and fallback while repeatedly switching languages',()=>{
    for(let pass=0;pass<3;pass++)for(const [key] of rows)for(const lang of ['hi','en','hi'] as const){
      expect(tr(lang,key as Word),lang+'/'+key).toBe(reference.getFixedT(lang)(key))
    }
    for(const lang of ['en','hi'] as const){
      expect(tr(lang,'unknown-translation' as Word)).toBe(reference.getFixedT(lang)('unknown-translation'))
      expect(tr(lang,errorWord('unknown-error'))).toBe(reference.getFixedT(lang)('unavailable'))
      expect(tr(lang,errorWord('schedule'))).toBe(reference.getFixedT(lang)('scheduleError'))
    }
  })
})
