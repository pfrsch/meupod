// Funciona offline. Mudou algum arquivo? Troque o número da versão.
const C='meupod-v11',F=['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'css/playlists.css', 'js/autorais.js', 'js/extras.js', 'js/controles.js', 'js/biblioteca.js', 'css/menus.css', 'css/midia.css', 'css/paineis.css', 'css/personalizar.css', 'css/base.css', 'js/midia.js', 'js/personalizar.js', 'js/player.js'];
oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting()));
onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('meupod')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()));
onfetch=e=>{if(e.request.url.startsWith(location.origin))e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))};
