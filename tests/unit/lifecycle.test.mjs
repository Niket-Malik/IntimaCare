import {describe,it,expect} from 'vitest'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
describe('additive lifecycle migration with synthetic SQLite records',()=>{
  it('preserves legacy rows and foreign keys; only real new final transitions acquire timestamps',()=>{
    const database=new DatabaseSync(':memory:')
    try{
      database.exec('PRAGMA foreign_keys=ON')
      database.exec(readFileSync('migrations/0001_initial.sql','utf8'))
      const insert=database.prepare("INSERT INTO appointments VALUES(?,NULL,NULL,?,?, 'Fixture','9876500001',NULL,'2020-01-01',600,630,?,'','draft-1',1,1)")
      for(const [id,state] of [['old-final','cancelled'],['old-accepted','accepted'],['new-final','pending']])insert.run(id,id+'-key',id+'-hash',state)
      const original=database.prepare('SELECT * FROM appointments ORDER BY id').all()
      database.exec(readFileSync('migrations/0007_appointment_retention.sql','utf8'))
      expect(database.prepare('SELECT * FROM appointments ORDER BY id').all()).toEqual(original)
      expect(database.prepare('SELECT count(*) AS n FROM appointment_lifecycle').get().n).toBe(0)
      expect(()=>database.prepare("INSERT INTO appointment_lifecycle(appointment_id,final_status_at) VALUES('old-final',123)").run()).toThrow()
      database.prepare("INSERT INTO appointment_lifecycle(appointment_id,legal_hold,unresolved_issue) VALUES('new-final',1,1)").run()
      database.prepare("UPDATE appointments SET state='declined',updated_at=12345 WHERE id='new-final'").run()
      expect(database.prepare("SELECT final_status_at,completed_at,legal_hold,unresolved_issue FROM appointment_records WHERE id='new-final'").get()).toMatchObject({final_status_at:12345,completed_at:null,legal_hold:1,unresolved_issue:1})
      expect(database.prepare("SELECT final_status_at FROM appointment_records WHERE id='old-final'").get().final_status_at).toBeNull()
      database.prepare("INSERT INTO appointment_lifecycle(appointment_id,final_state,final_status_at,completed_at) VALUES('old-accepted','completed',99999,99999)").run()
      expect(database.prepare("SELECT state,completed_at FROM appointment_records WHERE id='old-accepted'").get()).toMatchObject({state:'completed',completed_at:99999})
      expect(database.prepare("SELECT state FROM appointments WHERE id='old-accepted'").get().state).toBe('accepted')
      expect(database.prepare('PRAGMA foreign_key_check').all()).toEqual([])
      expect(database.prepare('PRAGMA integrity_check').get().integrity_check).toBe('ok')
    }finally{database.close()}
  })
})
