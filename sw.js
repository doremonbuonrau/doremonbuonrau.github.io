
const CACHE = 'reed-5c2070c53d8e';
const FILES = ["/","/index.html","/LICENSE","/manifest.webmanifest","/locales/vi/manifest.webmanifest","/locales/zh-Hans/manifest.webmanifest","/favicon-32.png","/icon-192.png","/icon-512.png","/icon-maskable-512.png","/apple-touch-icon.png","/scorefolio-v3-192.png","/scorefolio-v3-512.png","/scorefolio-v3-180.png","/scorefolio-v3-32.png","/scorefolio-v3-maskable.png","/offline-assets.json","/assets/index-BOSAvRpO.js","/assets/update-runner-D3Nu3dC2.js","/assets/ScoreView-BmBBE_Og.js","/assets/es-BfAuKjb3.js","/assets/esm-BftJxHPt.js","/assets/esm-Bk2wapqg.js","/assets/esm-EChUreBP.js","/assets/esm-SE4UX0o6.js","/assets/ort.wasm.bundle.min-BsVRe7_z.js","/assets/paddleocr-C53eHICd.js","/assets/pdf-B3RWzmXx.js","/assets/render-export-BrBv1EpT.js","/assets/runtime-mQSXGKYI.js","/assets/runtime.browser-CTWXKXj7.js","/assets/slur-BtKsHOO9.js","/assets/web-BWRExAG8.js","/assets/web-CslE99CS.js","/assets/web-DfgzYARk.js","/assets/web-update-BDKnpSJr.js","/assets/dizi-67-a6QIjTXv.wav","/assets/dizi-68-25zHN7UJ.wav","/assets/dizi-69-CfbA5khQ.wav","/assets/dizi-70-CUn_xkDm.wav","/assets/dizi-71-Dpj2hV7R.wav","/assets/dizi-72-CAPpMKQ8.wav","/assets/dizi-73-DIp2RuwY.wav","/assets/dizi-74-Dd9rkUi2.wav","/assets/dizi-75-C3iG8zwf.wav","/assets/dizi-76-D7JhN43T.wav","/assets/dizi-77-BdSuUZpv.wav","/assets/dizi-78-BaXiK55q.wav","/assets/dizi-79-CCbeWJ2I.wav","/assets/dizi-80-BQojfGfx.wav","/assets/dizi-81-C37QmLgn.wav","/assets/dizi-82-DwnF0pj5.wav","/assets/dizi-83-rCQ1e-iB.wav","/assets/dizi-84-DQr-gZjx.wav","/assets/dizi-85-DahmnTeK.wav","/assets/dizi-86-DYev_t5v.wav","/assets/dizi-87-saBpQahA.wav","/assets/dizi-88-D0fI7HrB.wav","/assets/dizi-89-Cj9xqM9W.wav","/assets/dizi-90-CIPkiLmg.wav","/assets/dizi-91-D8ufWgok.wav","/assets/flute-reference-6mrKwr17.jpg","/assets/index-B7E6qED7.css","/assets/ort-wasm-simd-threaded-DN_1uOdW.mjs","/assets/pdf.worker.min-CIqJB0yW.mjs","/assets/scan.worker-BHi4eoGy.js","/assets/jianpu-ChTCerhf.js","/assets/model-3u9V5YjB.js","/assets/notedata-cvg53f0K.js","/assets/ocr.worker-BCM8JL-t.js","/assets/ort.wasm.bundle.min-BF1EzGo8.js","/assets/ort.wasm.bundle.min-_hLxWYQx.js","/assets/paddleocr-fX0Zp-Zy.js","/assets/rasterglyphs-0DewHil_.js","/assets/rasterglyphs-CDj7Ghuu.js","/assets/rasterpage-CNR9mcXB.js","/assets/recognize-Dj6iRQc_.js","/assets/rolldown-runtime-CAoDHAWh.js","/assets/runtime-DoQsaq9q.js","/assets/runtime.browser-DMARfHMb.js","/assets/score-CcHhj1Ke.js","/assets/toxml-BFf1fqXY.js"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('reed-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
  if (event.data?.type === 'SCOREFOLIO_VERSION') event.ports?.[0]?.postMessage({ cache: CACHE });
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  // Release metadata must stay live across installed app versions.
  if (new URL(event.request.url).pathname === '/updates/latest.json') return;
  if (event.request.mode === 'navigate') {
    // The installed shell and its hashed assets are one release. Do not wait for
    // a sleeping/unreachable LAN server before opening a cached Home Screen app.
    const path = new URL(event.request.url).pathname;
    if (path !== '/' && path !== '/index.html') return;
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match('/index.html', { ignoreVary: true });
      if(cached?.redirected){const headers=new Headers(cached.headers);headers.delete('content-encoding');headers.delete('content-length');return new Response(cached.body,{status:200,headers});}
      return cached || fetch(event.request);
    }));
  } else {
    // These are same-origin static build assets. Preview servers can add Vary: Origin,
    // while module fetches and precache requests carry different Origin headers.
    event.respondWith(caches.open(CACHE).then(async cache => {
      const path = new URL(event.request.url).pathname;
      const range = event.request.headers.get('Range');
      // Safari media playback needs byte ranges, including when the recording is offline.
      if (range && (path.startsWith('/redist/cbf/')||path.startsWith('/redist/technique-refs/'))) {
        let full = await cache.match(path, { ignoreVary: true });
        if (!full) { full = await fetch(path); if (!full.ok) return full; await cache.put(path, full.clone()); }
        const bytes = await full.arrayBuffer(), match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match || !match[1] && !match[2]) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
        const start = match[1] ? Number(match[1]) : Math.max(0, bytes.byteLength - Number(match[2]));
        const end = Math.min(bytes.byteLength - 1, match[1] && match[2] ? Number(match[2]) : bytes.byteLength - 1);
        if (start > end || start >= bytes.byteLength) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
        return new Response(bytes.slice(start, end + 1), { status: 206, headers: { 'Content-Type': full.headers.get('Content-Type') || 'audio/wav', 'Accept-Ranges': 'bytes', 'Content-Length': String(end - start + 1), 'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.byteLength } });
      }
      const cached = await cache.match(event.request, { ignoreVary: true });
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok && response.status !== 206 && !event.request.headers.has('X-Reed-Offline-Pack') && (path.startsWith('/redist/') || path.startsWith('/assets/'))) await cache.put(event.request, response.clone());
      return response;
    }));
  }
});
