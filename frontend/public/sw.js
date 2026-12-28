const CACHE='intimayucare-public-v1'
const OFFLINE='/offline.html'
const localAssets=/^\/(assets\/[^/]+|icon(?:-\d+)?\.(svg|png)|hero-\d+\.(?:webp|avif)|favicon\.(?:svg|ico)|manifest\.webmanifest|brand-mark\.svg)$/
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([OFFLINE,'/icon-192.png?v=2'])))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if((key.startsWith('intimayucare-public-')||key.startsWith('intimacare-public-'))&&key!==CACHE)await caches.delete(key)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==location.origin)return
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match(OFFLINE)))
    return
  }
  if(!localAssets.test(url.pathname))return
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    const cached=await cache.match(request)
    if(cached&&url.pathname!=='/manifest.webmanifest')return cached
    const response=await fetch(request).catch(error=>{if(cached)return cached;throw error})
    if(response.ok)await cache.put(request,response.clone())
    return response
  })())
})
self.addEventListener('message',event=>{
  if(event.data?.type==='language'&&['en','hi'].includes(event.data.lang)){
    event.waitUntil(caches.open(CACHE).then(cache=>cache.put('/notification-language',new Response(event.data.lang))))
  }
})
function safeNotificationPath(value){
  return typeof value==='string'&&/^\/(en|hi)\/(?:portal|dashboard(?:#appointment=[a-f0-9]{64})?)$/.test(value)?value:'/en/portal'
}
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    let message={}
    try{message=event.data?.json()??{}}catch{}
    const hindi=message.lang==='hi'
    const lang=hindi?'hi':'en'
    const kind=['new','accepted','declined','test'].includes(message.kind)?message.kind:'update'
    const title=kind==='new'?(hindi?'IntimaYucare - नया अपॉइंटमेंट':'IntimaYucare - New Appointment'):
      kind==='test'?(hindi?'IntimaYucare - परीक्षण सूचना':'IntimaYucare - Test Notification'):
      (hindi?'IntimaYucare - अपॉइंटमेंट की सूचना':'IntimaYucare - Appointment Update')
    const body=kind==='new'?(hindi?'अपॉइंटमेंट का नया अनुरोध मिला है। देखने के लिए टैप करें।':'A new appointment request has been received. Tap to review.'):
      kind==='accepted'?(hindi?'आपका अपॉइंटमेंट अनुरोध स्वीकार किया गया है। जानकारी के लिए IntimaYucare खोलें।':'Your appointment request was accepted. Open IntimaYucare to review.'):
      kind==='declined'?(hindi?'आपका अपॉइंटमेंट अनुरोध अस्वीकार किया गया है। जानकारी के लिए IntimaYucare खोलें।':'Your appointment request was declined. Open IntimaYucare to review.'):
      (hindi?'जानकारी के लिए IntimaYucare खोलें।':'Open IntimaYucare to see the update.')
    const target=safeNotificationPath(message.url??'/'+lang+'/portal')
    const tag='intimacare-'+(typeof message.event==='string'?message.event.slice(0,160):'update')
    if((await self.registration.getNotifications({tag})).length)return
    await self.registration.showNotification(title,{body,icon:'/icon-192.png?v=2',badge:'/icon-192.png?v=2',tag,data:{url:target}})
  })())
})
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil(self.clients.openWindow(safeNotificationPath(event.notification.data?.url)))
})
