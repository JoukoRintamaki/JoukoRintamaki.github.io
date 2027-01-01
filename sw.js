// Sovellus avautuu heti välimuistista, ja uusi versio haetaan taustalla
// seuraavaa avausta varten.
const CACHE = 'lahtoaikalaskuri';
const FILES = [
    '/autolammitys.html',
    '/departureTimeCalculator.html', // ohjaa vanhasta osoitteesta uuteen
    '/manifest.webmanifest',
    '/icons/icon-180.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function refresh(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(path, response.clone());
    }
    return response;
}

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || url.origin !== location.origin || !FILES.includes(url.pathname)) {
        return;
    }
    const fresh = refresh(url.pathname);
    event.waitUntil(fresh.catch(() => { }));
    event.respondWith(caches.match(url.pathname, { cacheName: CACHE }).then(cached => cached || fresh));
});
