export async function api<T>(route:string,body?:unknown,method=body===undefined?'GET':'POST'):Promise<T>{
  let response:Response
  try {
    response=await fetch('/api/'+route,{method,cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)})
  } catch {throw new Error('offline')}
  if(!response.ok){
    const failure=await response.json().catch(()=>({error:'unavailable'})) as {error:string}
    throw new Error(failure.error)
  }
  return response.json() as Promise<T>
}
export const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
export function preference(key:string,value?:string){
  try{
    if(value!==undefined)localStorage.setItem('intimacare-'+key,value)
    return localStorage.getItem('intimacare-'+key)
  }catch{return null}
}
