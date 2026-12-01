const CACHE_NAME = 'estalvis-app-v29';
const APP_SHELL_ASSETS = [
    './',
    './index.html',
    './styles.css?v=29',
    './app.js?v=28',
    './manifest.json?v=28',
    './icons/icon-192.png?v=28',
    './icons/icon-512.png?v=28',
    './icons/icon-maskable-192.png?v=28',
    './icons/icon-maskable-512.png?v=28'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    const isGoogleFonts = url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';

    if (isGoogleFonts) {
        event.respondWith(
            caches.match(event.request).then(cached => {
                if (cached) return cached;
                return fetch(event.request)
                    .then(networkRes => {
                        if (networkRes && networkRes.ok) {
                            const clone = networkRes.clone();
                            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                            return networkRes;
                        }
                        return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
                    })
                    .catch(() => new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } }));
            })
        );
        return;
    }

    if (url.origin !== self.location.origin) return;
    if (url.pathname.includes('/tests/') || url.pathname.endsWith('/tests')) return;

    // Network-first for app shell (always gets fresh updates when online, instant cache fallback offline)
    event.respondWith(
        fetch(event.request)
            .then(networkRes => {
                if (!networkRes || !networkRes.ok) {
                    if (event.request.mode === 'navigate') {
                        return caches.match('./index.html').then(idx => idx || networkRes);
                    }
                    if (url.pathname.endsWith('/favicon.ico')) {
                        return caches.match('./icons/icon-192.png?v=28').then(ico => ico || new Response('', { status: 204 }));
                    }
                    return networkRes;
                }
                if (networkRes.status === 200 && networkRes.type === 'basic') {
                    const clone = networkRes.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                }
                return networkRes;
            })
            .catch(() => caches.match(event.request).then(cached => {
                if (cached) return cached;
                if (event.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
                if (url.pathname.endsWith('/favicon.ico')) {
                    return caches.match('./icons/icon-192.png').then(ico => ico || new Response('', { status: 204 }));
                }
                return new Response('', { status: 503, statusText: 'Offline' });
            }))
    );
});
