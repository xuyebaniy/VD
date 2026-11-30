/* Medication Cabinet: own scope; does not intercept the VashDoctor root PWA. */
const CACHE_NAME = 'lekarstvenny-kabinet-pwa-v2-present-2026-11-30';
const BASE = new URL('./', self.location.href);
const SHELL = [
  './', './index.html', './manifest.webmanifest', './pwa-install.js', './pwa-install.css', './screen-share.js', './screen-share.css', './present.html',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
].map(path=>new URL(path,BASE).href);
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('lekarstvenny-kabinet-pwa-') && n!==CACHE_NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event=>{
  const req=event.request;
  if(req.method!=='GET' || new URL(req.url).origin!==BASE.origin) return;
  const url=new URL(req.url);
  if(!url.pathname.startsWith(BASE.pathname)) return;
  if(!SHELL.includes(url.origin+url.pathname) && !req.mode.includes('navigate')) return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(res=>{
      if(res && res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(new URL('./index.html',BASE).href,copy)).catch(()=>{});}
      return res;
    }).catch(async()=>await caches.match(new URL('./index.html',BASE).href) || Response.error()));
    return;
  }
  event.respondWith(caches.match(req,{ignoreSearch:true}).then(cached=>cached||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy)).catch(()=>{});}return res;})));
});
