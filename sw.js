const CACHE_VERSION = 'devansh-sop-book-v11';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/themes.css',
  './css/base.css',
  './css/book-3d.css',
  './css/components.css',
  './css/responsive.css',
  './js/app.js',
  './js/vendor/three/three.module.js',
  './js/vendor/three/three.core.js',
  './js/core/config.js',
  './js/core/icons.js',
  './js/core/sound.js',
  './js/core/storage.js',
  './js/core/state.js',
  './js/core/surprise.js',
  './js/core/pwa.js',
  './js/engine/bookEngine.js',
  './js/engine/magicScene.js',
  './js/engine/popupMotion.js',
  './js/engine/popupTextures.js',
  './js/engine/popupModels.js',
  './js/engine/popupBook3D.js',
  './js/engine/clayPopup.js',
  './js/engine/renderer.js',
  './js/engine/toolbar.js',
  './js/widgets/hotspots.js',
  './js/widgets/sliderCalc.js',
  './js/widgets/flowchart.js',
  './js/widgets/compareSlider.js',
  './js/widgets/flipCard.js',
  './js/widgets/checklist.js',
  './js/widgets/glossary.js',
  './js/widgets/matrix.js',
  './js/widgets/quiz.js',
  './js/widgets/liveScene.js',
  './content/book-index.js',
  './content/glossary-data.js',
  './content/chapters/chapter-01.js',
  './content/chapters/chapter-02.js',
  './content/chapters/chapter-03.js',
  './content/chapters/chapter-04.js',
  './content/chapters/chapter-05.js',
  './content/chapters/chapter-06.js',
  './content/chapters/chapter-07.js',
  './content/chapters/chapter-08.js',
  './content/chapters/chapter-09.js',
  './assets/images/outbound-packing.jpg',
  './assets/images/handover-van.jpg',
  './assets/images/receiving-inspect.jpg',
  './assets/images/gcc-network.jpg',
  './assets/images/art-cover.jpg',
  './assets/images/art-packing.jpg',
  './assets/images/art-handover.jpg',
  './assets/images/art-dispatch.jpg',
  './assets/images/art-ship.jpg',
  './assets/images/art-variance.jpg',
  './assets/images/art-truck.jpg',
  './assets/images/art-shuttle.jpg',
  './assets/images/art-tracking.jpg',
  './assets/images/art-shield.jpg',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // Cache individually so one missing optional path never breaks installation
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first for HTML navigation so GitHub Pages updates reflect promptly
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Cache-first with background refresh (stale-while-revalidate) for static modules & media
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
