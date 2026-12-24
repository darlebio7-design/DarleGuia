// Guarda o app no aparelho para funcionar offline.
// Ao publicar uma mudança, aumente a versão.
const VERSAO = 'darleguia-v27';
const ARQUIVOS = ['./', 'style.css', 'montserrat.woff2', 'app.js', 'alimentos.js', 'comidas.js', 'calorias.js', 'medidas.js', 'edital.js', 'estudo.js', 'noticias.js', 'financas.js', 'lista.js', 'exercicios.js', 'musculos.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const DESENHOS = 'cardio-esteira cardio-bicicleta cardio-escada cardio-step cardio-caminhada cardio-corrida abductor adductor assisted-chin-up assisted-pull-up back-extension bench-press cable-fly cable-front-raise cable-rear-delt-fly chin-up dumbbell-overhead-tricep-extension forward-lunge incline-dumbbell-press lateral-raise leg-extension lying-leg-curl lying-squat machine-chest-press machine-curl machine-row pec-deck plank preacher-curl romanian-deadlift rope-hammer-curl seated-crunch seated-leg-curl seated-row smith-machine-squat smith-shrug standing-calf-raise straight-arm-pulldown sumo-deadlift tricep-pushdown wide-grip-lat-pulldown wrist-curl wrist-extension';
ARQUIVOS.push(...DESENHOS.split(' ').map(d => `exercicios/${d}.webp`));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO)
    .then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('darleguia-') && k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const pedido = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSAO).then(c => c.match(pedido)).then(r => r || fetch(e.request)));
});
