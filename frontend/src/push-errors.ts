// Native PushManager errors happen before a subscription can be sent to the API.
// Keep browser transport failures distinct from server and authentication errors.
export function pushError(cause:unknown):string{
  const error=cause as Error
  switch(error?.name){
    case 'AbortError': return 'pushServiceUnavailable'
    case 'NotSupportedError': return 'pushUnsupported'
    case 'InvalidCharacterError':
    case 'InvalidAccessError': return 'pushKeyInvalid'
    case 'InvalidStateError': return 'pushStateInvalid'
    case 'NotAllowedError': return 'pushPermissionRequired'
    case 'SecurityError': return 'pushPermissionRequired'
    default: return error?.message==='unavailable'?'pushServerError':error?.message||'pushServerError'
  }
}
