// Service worker van Coop Fighter (Q 1-12): na de eerste keer staat alles op het apparaat, zodat het spel
// daarna (bijna) meteen start, ook vanaf het icoon op het beginscherm.
//
// - De pagina zelf: eerst online kijken (max 3 seconden), anders de bewaarde versie (werkt dan ook offline).
// - Al het andere (code, plaatjes, geluid): meteen uit de opslag, en op de achtergrond kijken of er een nieuwere
//   versie online staat. Is er iets veranderd, dan krijgt de pagina een seintje ('nieuwe-versie') en laadt het spel
//   zich opnieuw (vlak na het starten), zodat je altijd de nieuwste versie ziet.
const OPSLAG = 'coopspel-v2';   // (sw.js zelf aanpassen = browsers halen de nieuwe service worker op)

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== OPSLAG) await caches.delete(k);
    await self.clients.claim();
  })());
});

let bezig = 0;          // hoeveel achtergrondcontroles lopen er nog
let veranderd = false;  // vond een van die controles een nieuwere versie?

// Is dit echt een andere versie? GitHub Pages geeft na elke publicatie alle bestanden een nieuwe etag,
// ook als er niets aan veranderd is. Daarom kijken we bij code en lijsten (js, json, css, html) naar de inhoud.
// Plaatjes en geluid tellen niet mee voor herladen: die worden wel vernieuwd in de opslag, en verschijnen
// bij het volgende deel of de volgende start.
const CODE = /\.(m?js|json|css|html?|webmanifest)$/i;
const geenCode = (url) => !CODE.test(new URL(url).pathname) && !new URL(url).pathname.endsWith('/');
async function zelfde(a, b, url) {
  if (geenCode(url)) return true;
  const ea = a.headers.get('etag'); const eb = b.headers.get('etag');
  if (ea && eb && ea === eb) return true;
  try { return (await a.clone().text()) === (await b.clone().text()); } catch (e) { return true; }
}

async function meld() {
  if (bezig > 0 || !veranderd) return;
  veranderd = false;
  for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ soort: 'nieuwe-versie' });
}

async function vernieuw(opslag, verzoek, oud) {
  bezig++;
  try {
    const nieuw = await fetch(verzoek, { cache: 'no-cache' });
    if (nieuw && nieuw.ok && nieuw.type === 'basic') {
      if (oud && !(await zelfde(oud, nieuw, verzoek.url))) veranderd = true;
      await opslag.put(verzoek, nieuw.clone());
    }
    return nieuw;
  } finally {
    bezig--;
    setTimeout(meld, 300);
  }
}

async function pagina(verzoek) {
  const opslag = await caches.open(OPSLAG);
  const sleutel = new URL('./', self.registration.scope).href;
  try {
    const net = await Promise.race([
      fetch(verzoek.url, { cache: 'no-cache', credentials: 'same-origin' }),
      new Promise((_, nee) => setTimeout(() => nee(new Error('traag')), 3000)),
    ]);
    if (net.ok) opslag.put(sleutel, net.clone());
    return net;
  } catch (e) {
    return (await opslag.match(sleutel)) || fetch(verzoek);
  }
}

async function bestand(verzoek, e) {
  const opslag = await caches.open(OPSLAG);
  const oud = await opslag.match(verzoek);
  if (oud) {
    // De pagina krijgt een kopie: het origineel bewaren we om de inhoud te vergelijken.
    e.waitUntil(vernieuw(opslag, verzoek, oud).catch(() => {}));
    return oud.clone();
  }
  try {
    const net = await fetch(verzoek);
    if (net.ok && net.type === 'basic') opslag.put(verzoek, net.clone());
    return net;
  } catch (fout) {
    return (await opslag.match(verzoek, { ignoreSearch: true })) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const v = e.request;
  if (v.method !== 'GET') return;
  const url = new URL(v.url);
  if (url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (v.headers.has('range')) return;   // stukjes van een bestand: gewoon via het net
  if (v.mode === 'navigate') { e.respondWith(pagina(v)); return; }
  e.respondWith(bestand(v, e));
});
