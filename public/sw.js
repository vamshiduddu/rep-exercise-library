/* Rep Library: shared public app shell only. Workout/meal entries stay in localStorage. */
'use strict';

const PREFIX = 'rep-library-pwa-';
const VERSION = 'v1';
const SHELL = PREFIX + VERSION + '-shell';
const ASSETS = PREFIX + VERSION + '-assets';
const OFFLINE = '/pwa/offline.html';
const PATHS = new Set(['/', '/routines/', '/stretches/', '/diet/']);
const PUBLIC_FILES = new Set([
  '/manifest.webmanifest', '/pwa/icon-192.png', '/pwa/icon-512.png',
  '/pwa/maskable-512.png', '/pwa/apple-touch-icon.png',
]);
const activeWarms = new Map();

const siteUrl = path => new URL(path, self.location.origin);
const canonical = path => path.endsWith('/') ? path : path + '/';
const allowedAsset = url => url.origin === self.location.origin && !url.search && (
  PUBLIC_FILES.has(url.pathname) || /^\/_next\/static\/[a-z0-9_./-]+\.(?:js|css|woff2?|png|svg)$/i.test(url.pathname)
);
const publicResponse = response => response.ok
  && new URL(response.url).origin === self.location.origin
  && !/\b(?:private|no-store)\b/i.test(response.headers.get('cache-control') || '')
  && (response.headers.get('vary') || '').trim() !== '*';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL).then(cache => cache.add(OFFLINE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== SHELL && key !== ASSETS)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function asset(url) {
  const cache = await caches.open(ASSETS);
  const previous = await cache.match(url, { ignoreVary: true });
  if (previous) return previous;
  const response = await fetch(url, { credentials: 'omit' });
  if (publicResponse(response)) await cache.put(url, response.clone()).catch(() => {});
  return response;
}

async function warm(path) {
  if (activeWarms.has(path)) return activeWarms.get(path);
  const task = (async () => {
    // Use cookie-free, public HTML, not rendered localStorage or RSC data.
    const url = siteUrl(path).href;
    const response = await fetch(url, { credentials: 'omit', cache: 'no-cache', headers: { Accept: 'text/html' } });
    if (!publicResponse(response) || !response.headers.get('content-type')?.includes('text/html')) return;
    const html = await response.clone().text();
    const files = [...new Set(html.match(/\/_next\/static\/[a-z0-9_./-]+\.(?:js|css|woff2?)(?=["'\s\\<])/gi) || [])];
    if (!files.length) return;
    const loaded = await Promise.all(files.map(path => asset(siteUrl(path).href)));
    if (!loaded.every(response => response.ok)) return;
    await (await caches.open(SHELL)).put(url, response);
  })().catch(() => {});
  activeWarms.set(path, task);
  try { await task; } finally { activeWarms.delete(path); }
}

self.addEventListener('message', event => {
  const message = event.data;
  if (event.source?.type === 'window' && message?.type === 'WARM_PUBLIC_ROUTE' && PATHS.has(message.path)) {
    event.waitUntil(warm(message.path));
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search || request.headers.has('range')) return;

  const path = canonical(url.pathname);
  if (request.mode === 'navigate' && PATHS.has(path)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(SHELL);
      return await cache.match(siteUrl(path).href, { ignoreVary: true })
        || await cache.match(OFFLINE)
        || Response.error();
    }));
    return;
  }

  // No API requests, third-party assets, user-specific pages, or framework flight requests.
  if (allowedAsset(url)) event.respondWith(asset(url.href));
});
