import {describe,it,expect} from 'vitest'
import {retentionDue,retentionReason,type RetentionRow} from '../../shared/retention'
const row:RetentionRow={state:'completed',final_status_at:Date.parse('2024-02-29T10:00:00Z'),legal_hold:0,unresolved_issue:0,related_active:0}
describe('non-destructive appointment retention rules',()=>{
  it('uses twelve calendar months and clamps leap day, including exact time boundary',()=>{
    const due=Date.parse('2025-02-28T10:00:00Z')
    expect(retentionDue(row.final_status_at!)).toBe(due)
    expect(retentionReason(row,due-1)).toBe('not_due')
    expect(retentionReason(row,due)).toBe('eligible')
    for(const state of ['completed','declined','cancelled'])expect(retentionReason({...row,state},due)).toBe('eligible')
  })
  it('never starts the clock on accepted/pending or invents legacy dates',()=>{
    for(const state of ['pending','accepted'])expect(retentionReason({...row,state},Date.now())).toBe('active')
    expect(retentionReason({...row,final_status_at:null},Date.now())).toBe('legacy_unreviewed')
  })
  it('preserves legal holds, complaints/disputes and related active appointments',()=>{
    expect(retentionReason({...row,legal_hold:1},Date.now())).toBe('legal_hold')
    expect(retentionReason({...row,unresolved_issue:1},Date.now())).toBe('unresolved_issue')
    expect(retentionReason({...row,related_active:1},Date.now())).toBe('related_active_appointment')
  })
})
