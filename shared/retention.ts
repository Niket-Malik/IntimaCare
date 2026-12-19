export type RetentionRow={state:string;final_status_at:number|null;legal_hold:number;unresolved_issue:number;related_active:number}
export const retentionReasons=['active','legacy_unreviewed','legal_hold','unresolved_issue','related_active_appointment','not_due','eligible'] as const
export type RetentionReason=typeof retentionReasons[number]
// Twelve calendar months, clamped to the last valid day (29 Feb -> 28 Feb).
export function retentionDue(at:number){
  const date=new Date(at),year=date.getUTCFullYear()+1,month=date.getUTCMonth()
  const day=Math.min(date.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate())
  return Date.UTC(year,month,day,date.getUTCHours(),date.getUTCMinutes(),date.getUTCSeconds(),date.getUTCMilliseconds())
}
export function retentionReason(row:RetentionRow,now:number):RetentionReason{
  if(!['completed','declined','cancelled'].includes(row.state))return 'active'
  if(row.legal_hold)return 'legal_hold'
  if(row.unresolved_issue)return 'unresolved_issue'
  if(row.related_active)return 'related_active_appointment'
  if(row.final_status_at===null||!Number.isFinite(row.final_status_at)||row.final_status_at<=0)return 'legacy_unreviewed'
  return retentionDue(row.final_status_at)<=now?'eligible':'not_due'
}
