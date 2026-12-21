// Skicileriz Biz: basit service worker (ana ekrana ekleme + çevrimdışı hız ölçer)
const C='skicileriz-v12';
const SHELL=['/','/hiz','/quiz.js','/ui.js','/uye.js','/skor','/manifest.webmanifest','/icons/192.png','/icons/512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  // önce ağ, olmazsa önbellek (pistte çekim zayıfsa hız ölçer yine açılsın)
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&SHELL.includes(u.pathname)){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request).then(m=>m||caches.match(u.pathname.startsWith('/hiz')?'/hiz':'/'))));
});
