import {describe,it,expect} from 'vitest'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {backupRetentionReport} from '../../scripts/backup-retention.mjs'
describe('backup rotation planning never removes an existing copy',()=>{
  it('blocks missing destinations without pretending that a schedule exists',async()=>{
    const report=await backupRetentionReport({operator:'clinic-owner-doctor',maxAgeDays:30,destinations:[]})
    expect(report.publicationBlocked).toBe(true)
    expect(report.automaticExpiryEnforced).toBe(false)
    expect(report.removed).toBe(0)
    expect(report.gaps).toContain('off_device_destination_missing')
  })
  it('requires the newest replacement to be verified, detects tampering and leaves all synthetic archives untouched',async()=>{
    const directory=await mkdtemp(path.join(tmpdir(),'intimayucare-rotation-test-'))
    try{
      const now=Date.parse('2026-12-20T12:00:00Z'),copies=[]
      for(const [file,createdAt] of [['old.backup','2026-10-01T00:00:00Z'],['new.backup','2026-12-20T00:00:00Z']]){
        const bytes=Buffer.concat([Buffer.from('INTIMACARE-BACKUP-1\n'),Buffer.alloc(44),Buffer.from('synthetic encrypted fixture '+file)])
        await writeFile(path.join(directory,file),bytes)
        copies.push({file,createdAt,sha256:createHash('sha256').update(bytes).digest('hex'),restoreVerifiedAt:createdAt})
      }
      const config={operator:'clinic-owner-doctor',maxAgeDays:30,destinations:[{id:'test-local',kind:'local',directory,copies}]}
      let report=await backupRetentionReport(config,now)
      expect(report.destinations[0].removalCandidates).toBe(1)
      expect(report.publicationBlocked).toBe(true)
      expect(await readFile(path.join(directory,'old.backup'),'utf8')).toContain('synthetic')
      copies[1].restoreVerifiedAt=''
      report=await backupRetentionReport(config,now)
      expect(report.destinations[0].removalCandidates).toBe(0)
      copies[1].sha256='0'.repeat(64)
      report=await backupRetentionReport(config,now)
      expect(report.destinations[0].gaps).toContain('destination_or_restore_receipt_not_verifiable')
    }finally{await rm(directory,{recursive:true,force:true})}
  })
})
