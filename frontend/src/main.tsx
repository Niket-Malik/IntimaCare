import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/noto-sans-devanagari/wght.css'
import { App } from './app'
import './style.css'
import './google-sign-in.css'
import type { Bootstrap } from '../../shared/clinic'
const data=JSON.parse(document.getElementById('bootstrap')!.textContent!) as Bootstrap
const root=document.getElementById('root')!
if(root.hasChildNodes())hydrateRoot(root,<App data={data}/>)
else createRoot(root).render(<App data={data}/>)
