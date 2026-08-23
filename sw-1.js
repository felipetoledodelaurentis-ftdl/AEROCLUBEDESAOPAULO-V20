// ===== SERVICE WORKER — GPS Aeronáutico / Aeroclube de São Paulo =====
// Guarda uma cópia do aplicativo (e da biblioteca de mapa) no celular,
// pra continuar abrindo mesmo sem internet depois da primeira vez.
//
// O que funciona offline: abrir o app, o mapa/carta, GPS, Track, relatório, PDF.
// O que NÃO funciona offline: login (se a sessão de 4h já tiver expirado),
// METAR/TAF/NOTAM/ROTAER/VAC, e o envio/leitura do Voos ao Vivo — essas
// partes precisam mesmo de internet no momento do uso.

const CACHE_NAME = 'aeroclube-app-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ASSETS_TO_CACHE).catch(() => {
        // se algum recurso externo falhar ao cachear na instalação, não trava o resto
      })
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// estratégia: tenta a rede primeiro (pra sempre pegar a versão mais nova quando
// online), e se falhar (sem internet), usa a cópia salva em cache.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
