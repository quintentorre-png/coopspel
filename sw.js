// Service worker van Coop Fighter (Q 1-12): na de eerste keer staat alles op het apparaat, zodat het spel
// daarna (bijna) meteen start, ook vanaf het icoon op het beginscherm.
//
// - De pagina zelf: eerst online kijken (max 3 seconden), anders de bewaarde versie (werkt dan ook offline).
// - Al het andere (code, plaatjes, geluid): meteen uit de opslag, en op de achtergrond kijken of er een nieuwere
//   versie online staat. Is er iets veranderd, dan krijgt de pagina een seintje ('nieuwe-versie') en laadt het spel
//   zich opnieuw (vlak na het starten), zodat je altijd de nieuwste versie ziet.
const OPSLAG = 'coopspel-v1';   // niet ophogen: dan moet iedereen alles opnieuw binnenhalen

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== OPSLAG) await caches.delete(k);
    await self.clients.claim();
  })());
});

let bezig = 0;          // hoeveel achtergrondcontroles lopen er nog
let veranderd = false;  // vond een van die controles een nieuwere versie?

// Is het bestand echt anders? GitHub Pages geeft na ELKE publicatie alle bestanden een nieuwe etag en datum,
// ook als er niets aan veranderd is. Daarom vergelijken we bij code de inhoud zelf (Q 1-12: het spel herlaadde
// bij elk volgend deel, waardoor volledig scherm wegviel en het scherm even zwart werd).
// Plaatjes en geluid tellen niet mee voor het seintje: die worden in de opslag vervangen en zijn er het volgende deel.
const IS_CODE = /\.(m?js|json|css|html|webmanifest)$/i;
async function anders(verzoek, a, b) {
  if (!IS_CODE.test(new URL(verzoek.url).pathname)) return false;
  try { return (await a.clone().text()) !== (await b.clone().text()); } catch (e) { return false; }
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
      if (oud && await anders(verzoek, oud, nieuw)) veranderd = true;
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
    e.waitUntil(vernieuw(opslag, verzoek, oud).catch(() => {}));
    return oud;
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
