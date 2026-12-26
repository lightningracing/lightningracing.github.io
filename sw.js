// Bildirimleri gösterir ve uygulamayı güncel tutar.
const C='lr-1',SHELL=['./','supabase.js','logo.png','icon-192.png','manifest.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(SHELL.map(u=>c.add(new Request(u,{cache:'no-cache'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const pages=()=>self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.filter(c=>c.url.startsWith(self.registration.scope)&&!/kilavuz|guide/.test(c.url)));
const REV=[60,40,60,40,60,40,260,90,420]; // gaz verir gibi titreşim
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 const k=['new','ok','back','sent','stuck','news'].includes(d.kind)?d.kind:'new',en=d.lang==='en',o={body:d.body||'Yeni bir gelişme var.',icon:'icon-192.png',badge:'badge.png',image:`n-${d.kind==='test'?'test':k}${en?'-en':''}.jpg`,vibrate:REV,lang:en?'en':'tr',data:{task:d.task||(d.kind==='news'?'duyuru':'')}};
 if(o.data.task)o.actions=[{action:'ac',title:d.kind==='news'?en?'Open post':'Duyuruyu aç':en?'Open task':'Görevi aç'}];
 e.waitUntil(Promise.all([self.registration.showNotification(d.title||'Lightning Racing',o),self.navigator.setAppBadge?.().catch(()=>{}),pages().then(l=>l.forEach(c=>c.postMessage({push:{t:d.title,b:d.body,k:d.kind,task:o.data.task}})))]))});
self.addEventListener('notificationclick',e=>{const t=e.notification.data?.task||'';e.notification.close();
 e.waitUntil(pages().then(l=>{if(!l[0])return self.clients.openWindow(self.registration.scope+(t?'?g='+t:''));if(t)l[0].postMessage({task:t});return l[0].focus()}))});
// Sayfa önce sunucudan sorulur, eski sürüm ekranda kalmaz. İnternet yoksa ya da 5 saniyede gelmezse cihazdaki açılır.
const page=async e=>{const c=await caches.open(C),k=new URL(e.request.url);k.search='';k.hash='';
 const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(k.href,r.clone()).catch(()=>{});return r});e.waitUntil(net.catch(()=>{}));
 const old=()=>c.match(k.href),r=await Promise.race([net.catch(()=>null),new Promise(f=>setTimeout(f,5000))]);
 return r?.ok?r:await old()||r||net};
// Resim, yazı tipi ve müzik cihazdan açılır, arkada tazelenir. Takım verisi buraya hiç girmez.
const file=async e=>{const c=await caches.open(C),o=await c.match(e.request),net=fetch(e.request).then(async r=>{if(r.status===200)await c.put(e.request,r.clone()).catch(()=>{});return r});e.waitUntil(net.catch(()=>{}));return o||net};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||q.headers.has('range'))return;
 if(q.mode==='navigate')e.respondWith(page(e));else if(u.origin===self.location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(file(e))});
