const C='dewantoro-app-20261219-r21e';
const A=['index.html','404.html','style.css?v=20261219-r21e','app.js?v=20261219-r21e','nav.js?v=20261219-r21e','registry-tool.js?v=20261219-r21e','gate-aktivasi.js?v=20261219-r21e','manifest.webmanifest','favicon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','fonts/barlow-condensed-600.woff2','fonts/barlow-condensed-700.woff2','contoh-transaksi.csv','tools/absensi.html','tools/administrasi-tu.html','tools/dana-bos.html','tools/kepala-sekolah.html','tools/laboratorium.html','tools/perangkat-pembelajaran.html','tools/perpustakaan.html','tools/sarpras.html','tools/tabungan.html','tools/waka-kurikulum.html','tools/wali-kelas.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).then(n=>{
      if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));}
      return n;
    }).catch(async()=>{
      const cocok=await caches.match(e.request,{ignoreSearch:true});
      if(cocok)return cocok;
      if(e.request.mode==='navigate')return caches.match('index.html');
      return Response.error();
    }));
});
