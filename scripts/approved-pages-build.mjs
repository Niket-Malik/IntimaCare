import { spawnSync } from 'node:child_process'

const commit=process.env.CF_PAGES_COMMIT_SHA
const approved=process.env.INTIMACARE_APPROVED_SHA
if(!commit||!/^[a-f0-9]{40}$/.test(commit)||commit!==approved){
  console.error('Pages build blocked: an operator must approve this exact commit in INTIMACARE_APPROVED_SHA before retrying the build.')
  process.exit(1)
}
const result=spawnSync(process.execPath,['scripts/build-pages.mjs'],{stdio:'inherit'})
process.exit(result.status??1)
