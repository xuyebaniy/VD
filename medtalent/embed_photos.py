#!/usr/bin/env python3
"""Create a *single-file* offline HTML with real clinician photos (only when downloaded).
All portraits remain associated with the exact source profile and physician.
No face synthesis or invented photos. No external CSS/JS/image dependencies.
"""
import re, json, base64, io, os, concurrent.futures, urllib.request, urllib.parse, time
from pathlib import Path
from PIL import Image, ImageOps

root=Path(__file__).resolve().parent
html=(root/'source.html').read_text(encoding='utf-8')
m=re.search(r'(<script type="application/json" id="baseData">)(.*?)(</script>)',html,re.S)
if not m: raise RuntimeError('Doctor database not found in source.html')
db=json.loads(m.group(2))
rows=[d for d in db['doctors'] if d.get('type')=='doctor']
def get(d):
    urls=list(dict.fromkeys([d.get('photoUrl','')]+(d.get('photoAlternates') or [])))
    original_urls=[u for u in urls if isinstance(u,str) and u.startswith('https://')]
    # Image CDN fallback serves publicly accessible photos when the host rejects hotlinking.
    for original in original_urls:
        if 'prodoctorov.ru/media/photo/' in original:
            clean=original.split('?')[0]
            urls.extend(['https://wsrv.nl/?url='+urllib.parse.quote(clean,safe=''), 'https://images.weserv.nl/?url='+urllib.parse.quote(clean,safe='')])
    for u in urls:
        if not isinstance(u,str) or not u.startswith('https://'): continue
        try:
            host=urllib.parse.urlsplit(u).netloc
            req=urllib.request.Request(u,headers={
                'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
                'Accept':'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
                'Referer':d.get('photoSourceUrl') or 'https://'+host+'/'})
            with urllib.request.urlopen(req,timeout=18) as res:
                if not (res.headers.get('content-type','').lower().startswith('image/')): continue
                data=res.read(4_000_001)
            if not (1500<len(data)<4_000_001): continue
            img=Image.open(io.BytesIO(data)); img.load()
            if img.width<65 or img.height<65: continue
            img=ImageOps.exif_transpose(img).convert('RGB')
            img.thumbnail((440,520),Image.Resampling.LANCZOS)
            buf=io.BytesIO();img.save(buf,'JPEG',quality=79,optimize=True)
            return (d['id'],'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode('ascii'),u)
        except Exception as e:
            print('Failed source',d['id'],u[:60],str(e)[:90],flush=True)
    return (d['id'],None,None)

targets=[d for d in rows if d.get('photoUrl')]
hits={}
with concurrent.futures.ThreadPoolExecutor(max_workers=9) as pool:
    for key,im,url in pool.map(get,targets):
        if im: hits[key]=(im,url)
for d in rows:
    if d['id'] in hits:
        d['photoData']=hits[d['id']][0]
        d['photoOffline']=True
        d['photoSavedFrom']=hits[d['id']][1]
        d['photoStatus']='embedded_real_photo'
# Delete live source image URLs to ensure it is genuinely fully offline:
# portraits not successfully downloaded will use neutral, labelled placeholders.
for d in rows:
    d.pop('photoUrl',None)
    d.pop('photoAlternates',None)
db['metadata']['version']='1.5'
db['metadata']['offlinePhotosEmbedded']=len(hits)
db['metadata']['offlinePhotosTotalProfiles']=len(rows)
db['metadata']['offlineBuildUtc']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
db['metadata']['offlineBuildNote']='Real images embedded only when public source returned an image; missing portraits are not fabricated.'
blob=json.dumps(db,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
html=html[:m.start(2)]+blob+html[m.end(2):]
html=html.replace('Кадровая база специалистов 1.4','Кадровая база специалистов 1.5')
html=html.replace('С адресом фотографии','Со встроенным фото')
html=html.replace('if(ui.photoOnly)list=list.filter(d=>!!(mod(d).photoData||d.photoData||mod(d).photoUrl||d.photoUrl));',
'if(ui.photoOnly)list=list.filter(d=>!!(mod(d).photoData||d.photoData));')
# Ensure avatars do not call external image proxies after failed local downloads.
html=html.replace('function imageProxy(u){', 'function imageProxy(u){')
html=html.replace("if(/^https?:\\/\\//i.test(direct))urls.push(direct,direct.replace(/\\?.*$/,''));", '')
html=html.replace("if(direct && /^https?:\\/\\//i.test(direct))urls.push(imageProxy(direct));", '')
# Statistic and source hint
html=html.replace('Есть ссылка на фото','Со встроенным фото')
html=html.replace('С адресом фотографии','Со встроенным фото')
html=html.replace('Портреты загружаются с сайтов-источников', 'Встроенные портреты работают без сети')
html=html.replace('</body>', '<script>window.MEDTALENT_EMBEDDED_PHOTOS='+str(len(hits))+';</script></body>')
out=root/'index.html'
out.write_text(html,encoding='utf-8')
print('Offline HTML:',out,'profiles',len(rows),'embedded photos',len(hits),'bytes',out.stat().st_size)
assert len(hits)>0,'No actual photos were fetched; refuse to present a photo-filled offline HTML'
