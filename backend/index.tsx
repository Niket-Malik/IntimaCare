import { Hono } from 'hono'
import { renderToString } from 'react-dom/server'
import { App as Website, privateRoutes } from '../frontend/src/app'
import { tr, type Word } from '../frontend/src/words'
import { initialClinic, pair, publicRoutes, type Bootstrap, type Lang } from '../shared/clinic'
import { api } from './api'
import { clinic, doctorConfigured } from './db'
import { currentUser, local, type App } from './security'

const app=new Hono<App>()
const escapable: Record<string,string>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
const html=(value:string)=>value.replace(/[&<>"']/g,c=>escapable[c])
const serialized=(data:unknown)=>JSON.stringify(data).replace(/</g,'\\u003c')
const siteOrigin=(request:string,configured?:string)=>configured?new URL(configured).origin:new URL(request).origin
const privatePage=(page:string)=>privateRoutes.includes(page)
const publicPage=(page:string)=>(publicRoutes as readonly string[]).includes(page)

app.use('*',async(c,next)=>{
  if(c.env.GATEWAY_ONLY==='yes'&&!local(c)&&new URL(c.req.url).origin!==c.env.PUBLIC_ORIGIN){
    return c.text('Not found',404,{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'})
  }
  c.header('X-Content-Type-Options','nosniff')
  c.header('Referrer-Policy','no-referrer')
  c.header('Permissions-Policy','camera=(), microphone=(), geolocation=()')
  c.header('X-Frame-Options','DENY')
  c.header('Content-Security-Policy',[
    "default-src 'self'", "script-src 'self' https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' https: data:",
    "frame-src https://challenges.cloudflare.com", "connect-src 'self' https://challenges.cloudflare.com",
    "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'"
  ].join('; '))
  if(new URL(c.req.url).protocol==='https:')c.header('Strict-Transport-Security','max-age=31536000')
  await next()
})
app.route('/api',api)
app.get('/robots.txt',c=>c.text('User-agent: *\nDisallow: /api/\nSitemap: '+siteOrigin(c.req.url,c.env.PUBLIC_ORIGIN)+'/sitemap.xml\n',200,{'Content-Type':'text/plain; charset=UTF-8'}))
app.get('/sitemap.xml',c=>{
  const origin=html(siteOrigin(c.req.url,c.env.PUBLIC_ORIGIN))
  const urls=['en','hi'].flatMap(lang=>publicRoutes.map(page=>{
    const suffix=page?'/'+page:''
    return '<url><loc>'+origin+'/'+lang+suffix+'</loc>'+['en','hi'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+origin+'/'+l+suffix+'"/>').join('')+'</url>'
  })).join('')
  return c.body('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+urls+'</urlset>',200,{'Content-Type':'application/xml; charset=utf-8'})
})
app.get('/',c=>{
  c.header('Cache-Control','no-store')
  return c.redirect(/(?:^|;\s*)intimacare_lang=hi(?:;|$)/.test(c.req.header('Cookie')??'')?'/hi':'/en')
})
app.get('*',async c=>{
  const path=c.req.path
  if(/^\/(?:assets\/|(?:hero-[\d]+\.(?:webp|avif)|icon(?:-\d+)?\.(?:svg|png)|favicon\.(?:ico|svg)|google-sign-in\.png|brand-mark\.svg|manifest\.webmanifest|sw\.js|offline\.html)$)/.test(path)){
    const response=await c.env.ASSETS.fetch(c.req.raw)
    if(path.startsWith('/assets/') && response.ok)c.header('Cache-Control','public, max-age=31536000, immutable')
    if(path==='/sw.js')c.header('Cache-Control','no-cache')
    return response
  }
  const match=path.match(/^\/(en|hi)(?:\/([a-z-]+))?\/?$/)
  const lang=(match?.[1]??'en') as Lang, page=match?(match[2]??''):'not-found'
  const known=publicPage(page), restricted=privatePage(page)
  const origin=siteOrigin(c.req.url,c.env.PUBLIC_ORIGIN)
  if(restricted){
    c.header('Cache-Control','no-store')
    c.header('X-Robots-Tag','noindex, nofollow')
  }
  if(match&&path.endsWith('/'))return c.redirect(path.slice(0,-1),308)
  if(page==='setup'&&await doctorConfigured(c.env.DB))return c.redirect('/'+lang+'/doctor-login')
  if(page==='dashboard'||page==='portal'){
    const viewer=await currentUser(c)
    if(!viewer)return c.redirect('/'+lang+(page==='dashboard'?'/doctor-login':'/login'))
    const destination=viewer.role==='doctor'?'dashboard':'portal'
    if(page!==destination)return c.redirect('/'+lang+'/'+destination)
  }
  let settings=initialClinic, degraded=false
  try{settings=await clinic(c.env.DB)}
  catch{degraded=true}
  const template=await c.env.ASSETS.fetch(new URL('/index.html',c.req.url))
  if(!template.ok)return c.text('Build the project before starting Wrangler.',503)
  const title=page===''?settings.clinicName[lang]+' | '+tr(lang,'label'):tr(lang,known||restricted?page as Word: 'notFound')+' | '+settings.clinicName[lang]
  const url=origin+'/'+lang+(page?'/'+page:'')
  const suffix=page?'/'+page:''
  const descriptions:Record<string,Word>={doctor:'doctorSub',hours:'hoursSub',faq:'seoFaq',privacy:'seoPrivacy'}
  const catalog=page==='services'||page===''?settings.services.filter(service=>service.category==='men'):[]
  const generalDescription=descriptions[page]?tr(lang,descriptions[page]):settings.seo[lang]
  const pageDescription=page==='contact'?tr(lang,'contactSeo'):page==='services'?tr(lang,'seoServices'):generalDescription
  // Keep homepage search copy concise even when saved general SEO mentions hours.
  const serviceNames=page==='services'?catalog.map(service=>service.title[lang]).filter(Boolean).join(' · '):''
  const description=page===''?tr(lang,'homeSeo'):(serviceNames?pageDescription+' '+serviceNames:pageDescription).slice(0,240)
  let metadata='<title>'+html(title)+'</title><meta name="description" content="'+html(description)+'">'
  if(known){
    const clinicName=settings.clinicName[lang]
    const contact=!!(settings.address[lang]&&settings.city[lang]&&(settings.phone||settings.email))
    const physicians=settings.doctorProfiles.flatMap((profile,index)=>profile.registration[lang]&&profile.name[lang]?
      [{'@type':'Physician',name:profile.name[lang],url:origin+'/'+lang+'/doctor#doctor-profile-'+(index+1)}]:[])
    const websiteSchema={'@context':'https://schema.org','@type':'WebSite','@id':origin+'/#website',name:'IntimaYucare',alternateName:new URL(origin).hostname,url:origin+'/',inLanguage:['en','hi']}
    const siteSchema=contact?{'@context':'https://schema.org','@type':'MedicalClinic',name:clinicName,url:origin+'/'+lang,inLanguage:lang,
      address:{'@type':'PostalAddress',streetAddress:settings.address[lang],addressLocality:settings.city[lang],addressCountry:'IN'},
      ...(settings.phone?{telephone:settings.phone}:{}),...(settings.email?{email:settings.email}:{}),
      ...(physicians.length?{employee:physicians}:{})
    }:websiteSchema
    const contactPoints=(['primaryContact','secondaryContact'] as const).filter(key=>settings[key]).map(key=>({
      '@type':'ContactPoint', name:tr(lang,key), telephone:settings[key],
    }))
    const schema=page==='contact'?{
      '@context':'https://schema.org','@type':'ContactPage',name:title,url,inLanguage:lang,description,
      mainEntity:{'@type':'Organization',name:clinicName,
        ...(contactPoints.length?{contactPoint:contactPoints}:{}),...(settings.email?{email:settings.email}:{})},
    }:siteSchema
    metadata+='<link rel="canonical" href="'+html(url)+'">'+['en','hi','x-default'].map(locale=>'<link rel="alternate" hreflang="'+locale+'" href="'+html(origin+'/'+(locale==='hi'?'hi':'en')+suffix)+'">').join('')
    metadata+='<meta property="og:type" content="website"><meta property="og:url" content="'+html(url)+'"><meta property="og:title" content="'+html(title)+'"><meta property="og:description" content="'+html(description)+'"><meta property="og:image" content="'+html(origin+'/hero-1100.webp')+'"><meta name="twitter:card" content="summary_large_image"><meta property="og:site_name" content="IntimaYucare"><meta name="twitter:title" content="'+html(title)+'"><meta name="twitter:description" content="'+html(description)+'"><meta name="twitter:image" content="'+html(origin+'/hero-1100.webp')+'">'
    if(page===''){
      const organizationId=origin+'/#organization'
      const organization={...(contact?siteSchema:{'@context':'https://schema.org'}),'@type':contact?'MedicalClinic':'Organization',
        '@id':organizationId,name:clinicName,url:origin+'/',logo:origin+'/icon-512.png'}
      metadata+='<script type="application/ld+json">'+serialized({...websiteSchema,publisher:{'@id':organizationId}})+'</script>'
      metadata+='<script type="application/ld+json">'+serialized(organization)+'</script>'
    }else metadata+='<script type="application/ld+json">'+serialized(schema)+'</script>'
    if(catalog.length){
      const list={
        '@context':'https://schema.org','@type':'ItemList',name:tr(lang,'services'),numberOfItems:catalog.length,
        itemListElement:catalog.map((service,index)=>({
          '@type':'ListItem',position:index+1,item:{
            '@type':'Service',name:service.title[lang],description:service.short[lang],
            url:origin+'/'+lang+'/services#service-'+index,
            provider:{'@type':'Organization',name:clinicName,url:origin+'/'+lang},
          },
        })),
      }
      metadata+='<script type="application/ld+json">'+serialized(list)+'</script>'
    }
    if(c.env.GOOGLE_VERIFICATION)metadata+='<meta name="google-site-verification" content="'+html(c.env.GOOGLE_VERIFICATION)+'">'
  }
  const indexable=known&&!degraded&&!!c.env.PUBLIC_ORIGIN&&c.env.INDEX_PUBLIC==='yes'
  if(!indexable){c.header('X-Robots-Tag','noindex, nofollow');metadata+='<meta name="robots" content="noindex,nofollow">'}
  const revalidateOnLoad=page===''||page==='contact'||page==='doctor'
  c.header('Cache-Control',known&&!degraded?(revalidateOnLoad?'public, max-age=0, must-revalidate':'public, max-age=0, s-maxage=60'):'no-store')
  // Hide only the default sample-data notice in explicit localhost development.
  // Keep stored settings, editor content and all production/custom notices unchanged.
  const displaySettings=local(c)?{...settings,notice:pair(
    settings.notice.en===initialClinic.notice.en?'':settings.notice.en,
    settings.notice.hi===initialClinic.notice.hi?'':settings.notice.hi,
  )}:settings
  const data:Bootstrap={lang,page,clinic:page==='contact'?{...displaySettings,address:pair('',''),city:pair('',''),seo:pair(tr('en','contactSeo'),tr('hi','contactSeo'))}:displaySettings,
    siteKey:c.env.TURNSTILE_SITE_KEY,pushKey:c.env.VAPID_PUBLIC}
  const templateText=await template.text()
  const output=templateText.replace('lang="en"','lang="'+lang+'"').replace('<!--metadata-->',()=>metadata)
    .replace('<!--app-->',()=>restricted?'':renderToString(<Website data={data}/>))
    .replace('<!--data-->',()=>'<script id="bootstrap" type="application/json">'+serialized(data)+'</script>')
  return c.html(output,known||restricted?200:404)
})
app.onError((error,c)=>{
  c.header('Cache-Control','no-store')
  c.header('X-Robots-Tag','noindex, nofollow')
  if(c.req.path.startsWith('/api/')){
    if(error instanceof SyntaxError)return c.json({error:'invalid'},400)
    return c.json({error:'unavailable'},503)
  }
  return c.text('IntimaYucare is temporarily unavailable. / IntimaYucare अभी उपलब्ध नहीं है।',503)
})
export default app
