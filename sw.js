// 오프라인 사용을 위한 캐시. 화면 파일을 한 번 받아 두면 네트워크 없이 열립니다.
// 화면을 수정해 배포할 때는 CACHE 이름을 올려야 기기에 새 버전이 반영됩니다.
var CACHE = 'rec-v20';
var FILES = ['./', './index.html'];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(FILES); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      });
    }).catch(function(){
      return caches.match('./index.html', {ignoreSearch: true});
    })
  );
});
