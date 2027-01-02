// App shell cache. Bump VERSION when a file changes, so players get the update.
const VERSION = 'mahjong-v5'
const FONTS = 'mahjong-fonts'
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'fonts/tilekanji.woff2',
  'js/ai.js',
  'js/app.js',
  'js/game.js',
  'js/guide.js',
  'js/guide/data.js',
  'js/guide/de.js',
  'js/guide/en.js',
  'js/guide/ja.js',
  'js/guide/nl.js',
  'js/hand.js',
  'js/i18n.js',
  'js/input.js',
  'js/net.js',
  'js/rules/sharecafe.js',
  'js/rules/taipa.js',
  'js/sound.js',
  'js/store.js',
  'js/table.js',
  'js/tiles.js',
  'js/tilesvg.js',
  'js/ui.js',
  'js/view.js',
  'vendor/trystero.mjs',
  'vendor/qrcode.mjs',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
]

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)))
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// The page asks for the new version when no game is running.
self.addEventListener('message', e => {
  if (e.data === 'skip-waiting') self.skipWaiting()
})

self.addEventListener('fetch', e => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET') return
  // Google Fonts: cache what we get, so the faces work offline later.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req)
      if (hit) return hit
      const res = await fetch(req)
      if (res.ok || res.type === 'opaque') c.put(req, res.clone())
      return res
    }).catch(() => fetch(req)))
    return
  }
  if (url.origin !== location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('index.html')))
    return
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)))
})
