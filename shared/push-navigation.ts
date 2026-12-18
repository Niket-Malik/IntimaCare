export function appointmentTarget(hash:string){
  const match=hash.match(/^#appointment=([a-f0-9]{64})$/)
  return match?.[1]??''
}
