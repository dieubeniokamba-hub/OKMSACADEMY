/* OKMS Academy — fonctionnement hors connexion */
const VERSION='okms-academy-v2';
const CORE=['./','index.html','manifest.webmanifest','assets/logo-full.webp','assets/logo-compact.webp','assets/studio.webp','assets/fonts/montserrat-latin.woff2','assets/fonts/inter-latin.woff2','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/favicon-64.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.endsWith('/cles.json'))return; /* toujours en ligne : nouvelles clés visibles tout de suite */
  if(req.mode==='navigate'){
    /* page : réseau d'abord (contenu à jour), cache si hors connexion ou connexion lente */
    e.respondWith(
      Promise.race([fetch(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('lent')),4000))])
        .then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return r})
        .catch(()=>caches.match('index.html').then(r=>r||caches.match('./')))
    );
    return;
  }
  /* fichiers : cache d'abord */
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp))}return r})));
});
