const CACHE='taqat-v2';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./quran.json'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(function(r){
      const cp=r.clone();
      caches.open(CACHE).then(function(c){ c.put('./index.html',cp); }).catch(function(){});
      return r;
    }).catch(function(){ return caches.match('./index.html').then(function(r){ return r||caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(r){ return r||fetch(req); }));
});
self.addEventListener('notificationclick',function(e){
  var data=(e.notification&&e.notification.data)||{};
  var key=data.key||null;
  var done=(e.action==='done');
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){
      if('focus' in list[i]){
        try{ list[i].postMessage({done:(done&&key)?key:null,action:e.action||''}); }catch(err){}
        return list[i].focus();
      }
    }
    var url=(done&&key)?('./?done='+encodeURIComponent(key)):'./';
    if(self.clients.openWindow) return self.clients.openWindow(url);
  }));
});
