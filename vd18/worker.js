const CACHE='vd-shell-violet-20261220-19a'
const ROOT=new URL(self.registration.scope)
const assetPaths=["vd18/08e5b0d23c6dd72a76cd.webp", "vd18/09b1f26132387099d5e6.webp", "vd18/0bdb6b660482d31531b3.woff", "vd18/0cbc7207455691c205f1.webp", "vd18/12473b78796c1f0aa4c2.webp", "vd18/1501187e35f0c7f7fbd3.webp", "vd18/17f56126caeadf94e031.webp", "vd18/18f9c8f5fe0949484126.webp", "vd18/1b45ba06ebaede02e473.webp", "vd18/1c6a72f3bcd476c49929.webp", "vd18/1f16e1b339508922a3dc.webp", "vd18/2033ef7c760bd777b864.webp", "vd18/219606c265d44367fb31.webp", "vd18/228e3f56bb47e95675ae.webp", "vd18/272d7387b2ceb3aa6ad0.webp", "vd18/2b586a63de49d367a106.webp", "vd18/2eafc829872c9917ac85.webp", "vd18/307601a49c2466f87b94.webp", "vd18/3a3845f31c0bbf17ace0.webp", "vd18/3c0f570cecfff3998121.webp", "vd18/3cf4e56a17a2fd769730.webp", "vd18/3d609a23c5e9582beefd.webp", "vd18/4325c0a317d0435e2f4e.webp", "vd18/44de84b7c27707724a9d.webp", "vd18/45bdf01ec420d3e739b2.webp", "vd18/49d3fe31080dfec8b5ce.webp", "vd18/4aa3991cf6cd3b49a5e6.webp", "vd18/4ec448e911580ee4f0d3.webp", "vd18/54462d9a6b70058fddbb.webp", "vd18/59967ab151c935665b6c.webp", "vd18/5e1330706ddce65cf7be.webp", "vd18/6347d702069fa7727ce2.webp", "vd18/682677e47c4fbbcebaf1.webp", "vd18/690d0422292fc9a55797.webp", "vd18/6c923e9646bdef3ea683.webp", "vd18/776ea95227d590c64164.webp", "vd18/7c591d58e0e8b44ab6be.webp", "vd18/7c8430b4975720d80cbc.webp", "vd18/7d4a260086017b426104.webp", "vd18/822a6621ccbe8d97d20a.woff", "vd18/8ee377b609b59bbc4fe4.webp", "vd18/909772a37bc75788d1ed.webp", "vd18/942b5ddd6d959fe1006b.webp", "vd18/9667aee73bcfd46ddab6.webp", "vd18/966c5c29b4755da84b68.woff", "vd18/a0f3ad09fd0f1d098dbc.webp", "vd18/a859714fa3eb87bb91d4.webp", "vd18/a904941fbadbb0bc5cb7.webp", "vd18/a9684efd31596f3ae36e.webp", "vd18/aa6aa361c235e3e2ba93.webp", "vd18/ad391f74c524a0af6f94.webp", "vd18/ae2a4ef1abc27d50af1d.webp", "vd18/aefaabbc591230b30dee.webp", "vd18/b0c971b7dd4bad60da8a.webp", "vd18/b236ba482009191f6a32.webp", "vd18/b71b0ad7e85b77554ff3.webp", "vd18/ba05ab3509fddc6b4924.webp", "vd18/bb55a5ca5c2042335b39.woff", "vd18/c03d0569909d4ee48261.webp", "vd18/c0b2a0c5c281ac94ffa7.webp", "vd18/cbdff0d6babce7f6078b.webp", "vd18/cc39d7709ba73ab37364.webp", "vd18/cceb3ebe121624a3726e.webp", "vd18/d2c58ac6bfe362642921.webp", "vd18/d65f24688a452f4343c2.webp", "vd18/d6e164bc165282d8b14a.webp", "vd18/e107106e3ff79ca0a693.webp", "vd18/e226a59551752978cacd.webp", "vd18/ec557b43d61555cab08a.webp", "vd18/ee080b4af15276e9554e.webp", "vd18/f307d78e50da780b209c.webp", "vd18/f99f6f08a9e504c89d17.webp", "vd18/fb5022326c50d44a8170.webp", "vd18/fcefa39d1b397e27089b.webp", "vd18/fe94a64de5ef0f1947a8.webp"]
const files=['index.html','manifest.webmanifest','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','vd18/mark.png',...assetPaths]
const urls=new Set(files.map(p=>new URL(p,ROOT).href))
const home=new URL('index.html',ROOT).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE)
 const queue=files.slice()
 async function worker(){while(queue.length){
  let name=queue.shift(),url=new URL(name,ROOT).href
  const res=await fetch(url,{credentials:'omit',cache:'reload'})
  if(!res.ok||res.redirected)throw Error('Asset unavailable '+name)
  if(name==='index.html'&&!(await res.clone().text()).includes('function focus19('))throw Error('Old build')
  await c.put(url,res)
 }}
 await Promise.all(Array.from({length:5},worker));await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE&&/^vd-(shell-|original-|public-directory-)/.test(k))await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname)||r.headers.has('authorization')||r.headers.has('range'))return
 const isHome=(u.pathname===ROOT.pathname||u.pathname===new URL(home).pathname)&&r.mode==='navigate'
 if(!isHome&&!urls.has(u.href))return
 if(isHome){
  e.respondWith((async()=>{try{
    const res=await fetch(r,{cache:'no-cache'})
    if(res.ok&&!res.redirected&&res.headers.get('content-type')?.includes('text/html')&&(await res.clone().text()).includes('function focus19('))return res
   }catch{}
   return (await caches.open(CACHE)).match(home)
  })())
 }else e.respondWith(caches.open(CACHE).then(async c=>(await c.match(u.href))||fetch(r)))
})
