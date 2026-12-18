// Het spel als app op je telefoon (Q 1-12):
// - service worker (sw.js): alles na de eerste keer bewaard, daarna start het meteen;
// - volledig scherm: knop op het titelscherm en in het pauzemenu (niet op iPhone: Safari kan dat daar niet;
//   daar zet je het spel op je beginscherm en opent het vanzelf zonder adresbalk).
import { meldNieuweVersie } from './Wissel.js';

const START = Date.now();

export function startApp() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  if (new URLSearchParams(location.search).has('geenopslag')) {
    // Noodknop om te testen: alles weggooien en zonder service worker spelen.
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
    return;
  }
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (!e.data || e.data.soort !== 'nieuwe-versie') return;
    // Net gestart? Dan meteen de nieuwe versie laden (gaat snel, alles staat al klaar).
    // Al aan het spelen? Dan pas bij het volgende deel.
    let net = false;
    try { net = Date.now() - Number(sessionStorage.getItem('coopspel-ververst') || 0) < 60000; } catch (f) { /* */ }
    // Niet op volledig scherm: herladen zou je daar uit halen (Q 1-12).
    if (Date.now() - START < 15000 && !net && !isVolScherm()) {
      try { sessionStorage.setItem('coopspel-ververst', String(Date.now())); } catch (f) { /* */ }
      location.reload();
    } else meldNieuweVersie();
  });
  const meld = () => navigator.serviceWorker.register('sw.js').catch((e) => console.info('[app] geen service worker:', e));
  if (document.readyState === 'complete') meld(); else window.addEventListener('load', meld);
}

// ---- Als app installeren (Q 2-12) ----
// Android/Chrome: de browser geeft een 'beforeinstallprompt'; die vangt index.html op in window.coopInstalleer.
// iPhone/iPad: er is geen installatievraag, alleen Delen > Zet op beginscherm (uitleg in ui/Appvraag.js).

export function opIPhone() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function kanInstallerenMetKnop() {
  return !!window.coopInstalleer;
}

// Toont de echte installatievraag van Android. Geeft true terug als de speler 'installeren' koos.
export async function installeer() {
  const e = window.coopInstalleer;
  if (!e) return false;
  window.coopInstalleer = null;   // kan maar één keer
  try {
    e.prompt();
    const k = await e.userChoice;
    return !!k && k.outcome === 'accepted';
  } catch (f) { return false; }
}

// ---- Volledig scherm ----

const doc = document;
const elem = () => doc.documentElement;

export function alsApp() {
  return (window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches))
    || navigator.standalone === true;
}

export function kanVolScherm() {
  const e = elem();
  // Losse eindgevecht (?statusquo, Q 18-12): de knop altijd laten zien als de browser het kan, ook als het venster
  // op de Mac al groot staat (groene knop) of als app draait. Dan verdwijnen ook de balken van de browser.
  const altijd = new URLSearchParams(location.search).has('statusquo');
  return (altijd || !alsApp()) && !!(e.requestFullscreen || e.webkitRequestFullscreen) && (doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
}

export function isVolScherm() {
  return !!(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export function wisselVolScherm() {
  try {
    if (isVolScherm()) {
      (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      return;
    }
    const e = elem();
    const p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' });
    // Op een telefoon meteen liggend vastzetten (Android); lukt dat niet, dan is het ook goed.
    const lig = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (f) { /* */ } };
    if (p && p.then) p.then(lig).catch(() => {}); else lig();
  } catch (f) { /* niet ondersteund */ }
}
