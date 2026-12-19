import {readFile,readdir,lstat,realpath} from 'node:fs/promises'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'

// Inspection only. This module deliberately has no unlink/rm, export or decrypt operation.
export async function backupRetentionReport(config,now=Date.now()){
  const destinations=[]
  if(config.maxAgeDays!==30||config.operator!=='clinic-owner-doctor'||!Array.isArray(config.destinations))throw Error('Invalid retention configuration')
  const ids=new Set()
  for(const destination of config.destinations){
    if(!/^[a-z0-9-]{1,50}$/.test(destination.id)||ids.has(destination.id))throw Error('Invalid destination identifier')
    ids.add(destination.id)
    const report={id:destination.id,kind:destination.kind,inspected:false,verifiedReplacement:false,expiredCopies:0,removalCandidates:0,untrackedFiles:0,gaps:[]}
    destinations.push(report)
    if(!['local','off-device'].includes(destination.kind)||!destination.directory||!path.isAbsolute(destination.directory)){
      report.gaps.push('destination_not_configured');continue
    }
    try{
      const root=await realpath(destination.directory)
      if(root===path.parse(root).root||(await lstat(destination.directory)).isSymbolicLink())throw Error('Unsafe destination')
      const entries=await readdir(root,{withFileTypes:true})
      if(!Array.isArray(destination.copies))throw Error('Manifest missing')
      const known=new Set(),copies=[]
      for(const copy of destination.copies){
        if(typeof copy.file!=='string'||copy.file!==path.basename(copy.file)||!copy.file.endsWith('.backup')||known.has(copy.file))throw Error('Invalid manifest')
        known.add(copy.file)
        const location=path.join(root,copy.file),info=await lstat(location)
        if(!info.isFile()||info.isSymbolicLink()||info.size>510*1024*1024)throw Error('Unsafe archive')
        const created=Date.parse(copy.createdAt),verified=Date.parse(copy.restoreVerifiedAt)
        if(!Number.isFinite(created)||created>now||!/^[a-f0-9]{64}$/.test(copy.sha256))throw Error('Invalid receipt')
        const archive=await readFile(location),magic=Buffer.from('INTIMACARE-BACKUP-1\n')
        if(archive.length<magic.length+44||!archive.subarray(0,magic.length).equals(magic))throw Error('Encrypted archive header missing')
        const digest=createHash('sha256').update(archive).digest('hex')
        if(digest!==copy.sha256)throw Error('Receipt hash mismatch')
        copies.push({created,expired:created<=now-30*86400000,verified:Number.isFinite(verified)&&verified>=created&&verified<=now})
      }
      // Unknown files/subdirectories may contain unmanaged copies; never silently ignore them.
      report.untrackedFiles=entries.filter(entry=>!known.has(entry.name)).length
      report.inspected=true
      const newest=Math.max(-Infinity,...copies.map(copy=>copy.created))
      report.verifiedReplacement=copies.some(copy=>copy.created===newest&&!copy.expired&&copy.verified)
      report.expiredCopies=copies.filter(copy=>copy.expired).length
      report.removalCandidates=report.verifiedReplacement&&report.untrackedFiles===0?report.expiredCopies:0
      if(!report.verifiedReplacement)report.gaps.push('newest_backup_restore_not_verified_or_expired')
      if(report.untrackedFiles)report.gaps.push('unmanaged_files_or_directories')
      // A successful inventory is not an active expiry schedule.
      report.gaps.push('expiry_execution_not_enabled_dry_run_only')
    }catch{report.gaps.push('destination_or_restore_receipt_not_verifiable')}
  }
  const gaps=[]
  if(!destinations.some(d=>d.kind==='local'))gaps.push('local_destination_missing')
  if(!destinations.some(d=>d.kind==='off-device'))gaps.push('off_device_destination_missing')
  return {dryRun:true,operator:config.operator,maxAgeDays:30,checkedAt:new Date(now).toISOString(),removed:0,automaticExpiryEnforced:false,publicationBlocked:true,gaps,destinations}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{
    if(process.argv.length!==3)throw Error('Configuration required')
    const report=await backupRetentionReport(JSON.parse(await readFile(process.argv[2],'utf8')))
    console.log(JSON.stringify(report,null,2))
    process.exitCode=report.publicationBlocked?2:0
  }catch{console.error('Read-only backup report failed. Check the private configuration and receipts; no files were changed.');process.exitCode=1}
}
