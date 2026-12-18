// Spelen met een controller (Q 13-12): PS4-controller via USB (of bluetooth) in de laptop.
// Werkt met elke controller die de browser kent (Gamepad API), PS4 en Xbox op dezelfde plekken.
//
// Hoe: de controller "drukt toetsen in". Elke knop stuurt dezelfde toets als op het toetsenbord,
// dus alles werkt meteen mee: lopen, springen, slaan, menu's, kaart, dialogen, pauze.
//
//   PS4                    toets       wat
//   pijltjes / linkerstick pijltjes    lopen, kiezen in menu's, omhoog = praten, omlaag = bukken/knuffel
//   kruisje (X)            spatie      springen (nog eens = salto), menu: kiezen
//   vierkant               X           slaan / praten (vasthouden = bliksemworp)
//   rondje, R1, R2         shift       dash (vasthouden = rennen)
//   driehoek, L1, L2       D           Rankenhaak
//   OPTIONS                Esc         pauze / terug
//   SHARE                  H           besturing aan of uit
//
// Let op: de browser ziet de controller pas na de eerste knopdruk. Dan komt er even een klein icoontje.

const T = {
  links: ['ArrowLeft', 'ArrowLeft', 37],
  rechts: ['ArrowRight', 'ArrowRight', 39],
  omhoog: ['ArrowUp', 'ArrowUp', 38],
  omlaag: ['ArrowDown', 'ArrowDown', 40],
  spatie: [' ', 'Space', 32],
  x: ['x', 'KeyX', 88],
  shift: ['Shift', 'ShiftLeft', 16],
  d: ['d', 'KeyD', 68],
  esc: ['Escape', 'Escape', 27],
  h: ['h', 'KeyH', 72],
};

// Knopnummers in de standaard-indeling (Chrome, Edge, Firefox op Windows/Mac).
const KNOPPEN = {
  0: 'spatie',   // kruisje
  1: 'shift',    // rondje
  2: 'x',        // vierkant
  3: 'd',        // driehoek
  4: 'd',        // L1
  5: 'shift',    // R1
  6: 'd',        // L2
  7: 'shift',    // R2
  8: 'h',        // SHARE
  9: 'esc',      // OPTIONS
  12: 'omhoog', 13: 'omlaag', 14: 'links', 15: 'rechts',
};

const STICK_X = 0.5;
const STICK_Y = 0.65;   // omlaag iets zwaarder, anders buk je per ongeluk tijdens het lopen

const ingedrukt = {};   // toetsnaam -> true
let aantal = 0;         // hoeveel controllers er nu aan zitten
let gestart = false;

export const controllerAan = () => aantal > 0;

// Twee spelers op één scherm (Q 18-12, zie TweeSpelers.js). Staat 'speler2Pad' aan (in een level en op het
// keuzescherm met 2 spelers), dan drukt één controller geen toetsen meer in maar is die van speler 2:
//   twee controllers: de eerste = speler 1 (net als het toetsenbord), de tweede = speler 2
//   één controller:   die is van speler 2 (speler 1 speelt dan op het toetsenbord)
// Wat speler 2 nu indrukt staat in speler2.wil (zelfde namen als hierboven: links, spatie, x, shift, ...).
export const speler2 = { pad: false, wil: {}, heeft: false };
export function speler2Pad(aan) { speler2.pad = !!aan; if (!aan) { speler2.wil = {}; speler2.heeft = false; } }

function stuur(type, naam) {
  const [key, code, keyCode] = T[naam];
  const e = new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
  // keyCode kan niet via de constructor in elke browser; Phaser leest hem wel.
  Object.defineProperty(e, 'keyCode', { get: () => keyCode });
  Object.defineProperty(e, 'which', { get: () => keyCode });
  window.dispatchEvent(e);
}

function zet(naam, aan) {
  if (!!ingedrukt[naam] === aan) return;
  ingedrukt[naam] = aan;
  stuur(aan ? 'keydown' : 'keyup', naam);
}

function lees(pad) {
  const wil = {};
  const b = pad.buttons;
  for (const [i, naam] of Object.entries(KNOPPEN)) {
    const k = b[i];
    if (k && (k.pressed || k.value > 0.5)) wil[naam] = true;
  }
  const [ax = 0, ay = 0] = pad.axes;
  if (ax < -STICK_X) wil.links = true;
  if (ax > STICK_X) wil.rechts = true;
  if (ay < -STICK_Y) wil.omhoog = true;
  if (ay > STICK_Y) wil.omlaag = true;
  // Sommige browsers geven de PS4 zonder standaard-indeling: pijltjes dan op as 6/7 (of 9 = 'hoed').
  if (pad.mapping !== 'standard') {
    if (pad.axes.length >= 8) {
      if (pad.axes[6] < -0.5) wil.links = true;
      if (pad.axes[6] > 0.5) wil.rechts = true;
      if (pad.axes[7] < -0.5) wil.omhoog = true;
      if (pad.axes[7] > 0.5) wil.omlaag = true;
    }
  }
  return wil;
}

function tik() {
  requestAnimationFrame(tik);
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter((p) => p && p.connected) : [];
  if (pads.length !== aantal) {
    if (pads.length > aantal) toonIcoon(pads[pads.length - 1]);
    aantal = pads.length;
  }
  // Staat er een HTML-schermpje open (naam invullen, alleen of samen)? Dan daar de knoppen bedienen.
  const a = document.activeElement;
  // (Alleen invulvakjes en knopjes in zo'n schermpje: een los aangeklikt knopje mag het spel niet stilzetten.)
  const html = a && a.offsetParent !== null && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)
    || (a.tagName === 'BUTTON' && !!a.closest('.samenscherm, #naamvraag')));
  const wil = {};
  let eigen = pads;
  if (speler2.pad && pads.length) {
    const p2 = pads.length >= 2 ? pads[1] : pads[0];
    speler2.wil = lees(p2);
    speler2.heeft = true;
    eigen = pads.filter((p) => p !== p2);
  } else if (speler2.heeft) { speler2.wil = {}; speler2.heeft = false; }
  eigen.forEach((p) => Object.assign(wil, lees(p)));
  if (html) {
    bedienHtml(a, wil);
    // Alles loslaten, en wat nog vastgehouden wordt stil bijhouden: daarna telt het pas bij een nieuwe druk.
    for (const naam of Object.keys(T)) { zet(naam, false); ingedrukt[naam] = !!wil[naam]; }
    return;
  }
  for (const naam of Object.keys(T)) zet(naam, !!wil[naam]);
}

// HTML-schermpjes: pijltjes = naar het volgende vakje of knopje, kruisje = kiezen.
function bedienHtml(a, wil) {
  const net = (k) => wil[k] && !ingedrukt[k];
  const doos = a.closest('.samenscherm, #naamvraag, body > *') || document.body;
  const dingen = Array.from(doos.querySelectorAll('input, textarea, button, select'))
    .filter((el) => el.offsetParent !== null && !el.disabled);
  const i = dingen.indexOf(a);
  const stap = (net('rechts') || net('omlaag')) ? 1 : (net('links') || net('omhoog')) ? -1 : 0;
  if (stap && dingen.length > 1 && !(a.tagName === 'INPUT' && (net('links') || net('rechts')))) {
    const n = dingen[(i + stap + dingen.length) % dingen.length];
    n.focus();
    dingen.forEach((el) => el.classList.toggle('pad-focus', el === n));
  } else if (net('spatie')) {
    if (a.tagName === 'BUTTON') a.click();
    else if (a.form) {
      if (a.id === 'naamveld' && !a.value.trim()) a.value = 'Speler';   // zonder toetsenbord toch verder
      a.form.requestSubmit();
    }
  }
}

// Klein icoontje rechtsonder, 3 tellen (geen uitleg-scherm).
function toonIcoon(pad) {
  const ps = /054c|playstation|dualshock|dualsense|wireless controller/i.test(pad.id || '');
  let el = document.getElementById('controller-icoon');
  if (!el) {
    el = document.createElement('div');
    el.id = 'controller-icoon';
    document.body.appendChild(el);
  }
  el.innerHTML = `<svg viewBox="0 0 22 14" width="33" height="21" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#efeae0" d="M4 1h4v1h6V1h4v1h1v1h1v3h1v5h-1v1h-1v1h-3v-1h-1v-1H7v1H6v1H3v-1H2v-1H1V6h1V3h1V2h1z"/>
    <path fill="#1a1423" d="M5 4h1v1h1v1H6v1H5V6H4V5h1zM16 4h1v1h-1zM18 5h1v1h-1zM14 5h1v1h-1zM16 6h1v1h-1z"/>
    <path fill="#5aa9e6" d="M8 8h2v1H8zM12 8h2v1h-2z"/>
  </svg><span>${ps ? 'PS4-controller' : 'Controller'} aan</span>`;
  el.classList.remove('weg');
  void el.offsetWidth;   // animatie opnieuw starten
  el.classList.add('zien');
  clearTimeout(el.tijd);
  el.tijd = setTimeout(() => { el.classList.remove('zien'); el.classList.add('weg'); }, 3000);
}

export function startController() {
  if (gestart || !navigator.getGamepads) return;
  gestart = true;
  window.addEventListener('gamepaddisconnected', () => {
    // Losgetrokken met een knop ingedrukt: alles loslaten.
    if (!Array.from(navigator.getGamepads()).some((p) => p && p.connected)) {
      for (const naam of Object.keys(T)) zet(naam, false);
    }
  });
  requestAnimationFrame(tik);
}
