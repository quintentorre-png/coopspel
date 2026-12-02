// De arena's in West (Q 2-12, ronde 2 na de kritiek van Q): groter dan het scherm, met veel hoogte.
// Alles wat je ziet is getekend (assets/arena_<naam>/, gemaakt met tools/arena/maak.py); de tegels zijn
// onzichtbaar, platforms zijn dingen (eigenDingen met vlakken in pixels van het plaatje: [van x, tot x, hoogte]).
// Plaatsen: x = midden in tegels (pixel = x * 16 + 8), y = onderkant in tegels (pixel = y * 16).
// Testen: ?arena=ring (westerpark, pontsteiger, sloterdijk, hallen), &overzicht = alles in beeld. Zie Arena.js.
import { arena } from './Arena.js';
import { ringGevaren } from './gevaren/ring.js';
import { westerparkGevaren } from './gevaren/westerpark.js';
import { pontsteigerGevaren } from './gevaren/pontsteiger.js';
import { sloterdijkGevaren } from './gevaren/sloterdijk.js';

// Een kaart van b x h tegels: onderin 'vloer' rijen met grond op de plekken van 'stukken' ([van, tot] in
// tegels; zonder stukken overal grond). Waar geen grond is, is water.
function kaart(b, h, vloer, stukken = [[0, b - 1]]) {
  const leeg = ' '.repeat(b);
  const rij = Array.from({ length: b }, (_, x) => (stukken.some(([a, c]) => x >= a && x <= c) ? '#' : ' ')).join('');
  const rijen = Array.from({ length: h - vloer }, () => leeg);
  rijen[h - vloer - 1] = '  P' + leeg.slice(3);
  return [...rijen, ...Array.from({ length: vloer }, () => rij)];
}

function basis(naam, art, b, h, opzet, extra) {
  return {
    naam, art, pvp: true, geenHerstel: true, geenMaatjes: true, toonNamen: false,
    vaardigheden: { zwaard: true, dubbelsprong: true, schildstoot: true, bliksem: true, haak: true },
    kamers: [{ naam: 'arena', vanX: 0, totX: b - 1 }],
    tegelsoorten: [{ soort: 'vloer' }],
    onzichtbaar: Array.from({ length: h }, (_, y) => ({ vanX: 0, totX: b - 1, y })),
    systemen: [arena(opzet)],
    ...extra,
  };
}

// De Ring (A10 West bij De Vlugtlaan), 608 x 272 (ronde 3: 0,85x): de weg is de vloer (240). Links metrostation
// De Vlugtlaan op zijn viaduct (perron 59, dak 99, trappenhuis 104), in het gat een lantaarnpaal met een oog om
// aan te haken, rechts een portaal met het A10-bord op twee poten met ladders (loopbrug 127). Achter de weg de
// lagen: geluidsscherm, de flats van Bos en Lommer, de skyline van Sloterdijk en de avondlucht.
// Auto's, busjes, vrachtwagens en scooters: gevaren/ring.js.
export const arena_ring = basis('De Ring', 'arena_ring', 38, 17, {
  gevaren: ringGevaren,
  spawns: [[3, 15], [35, 15], [12, 11.25]],
}, {
  kaart: kaart(38, 17, 2),
  eigenDingen: {
    vlugtlaan: { b: 252, h: 115, vlakken: [[42, 251, 59], [44, 242, 99], [4, 41, 104]] },
    portaal: { b: 232, h: 128, vlakken: [[0, 231, 127]], klim: [[9, 127, 0], [222, 127, 0]] },
    ringlamp: { b: 51, h: 176, vlakken: [] },
    routebord: { b: 19, h: 56, vlakken: [] },
  },
  dingen: [
    { soort: 'routebord', x: 16.2, y: 15 },
    { soort: 'ringlamp', x: 18.25, y: 15 },
    { soort: 'vlugtlaan', x: 7.375, y: 15 },
    { soort: 'portaal', x: 29.75, y: 15 },
  ],
  haakpunten: [{ x: 19.1, y: 4.1, stijl: 'mast' }],
});

// Westerpark, 640 x 320: links de oever met de grote plataan, rechts de treurwilg, allebei met takken om op
// te staan. In het midden de vijver met een houten boogbrug. De reiger staat op de brug of in het ondiepe water.
export const arena_westerpark = basis('Westerpark', 'arena_westerpark', 40, 20, {
  gevaren: westerparkGevaren,
  spawns: [[3, 18], [37, 18], [20.75, 16]],
}, {
  kaart: kaart(40, 20, 2, [[0, 11], [31, 39]]),
  eigenDingen: {
    plataan: { b: 205, h: 230, vlakken: [[0, 54, 76], [0, 54, 141], [142, 204, 110], [148, 204, 181], [44, 172, 221]] },
    wilg: { b: 205, h: 240, vlakken: [[0, 50, 197], [0, 100, 136], [112, 195, 99], [128, 204, 153], [56, 150, 234]] },
    brug: { b: 150, h: 43, vlakken: [[0, 24, 22], [24, 50, 28], [50, 100, 32], [100, 126, 28], [126, 150, 22]] },
  },
  dingen: [
    { soort: 'plataan', x: 5.75, y: 18 }, { soort: 'wilg', x: 33.75, y: 18 },
    { soort: 'brug', x: 20.75, y: 18.25 },
  ],
});

// Pontsteiger (Houthavens), 640 x 320: de kade met het wachthokje, een houten steiger, en in het midden een
// drijvende havenkraan (dek, machinehuis, cabine, giek en haak). Rechts legt de pont aan. Huizenbubbels zweven
// boven het water: erop springen = stuiteren, ertegenaan = au (gevaren/pontsteiger.js).
export const arena_pontsteiger = basis('Pontsteiger', 'arena_pontsteiger', 40, 20, {
  gevaren: pontsteigerGevaren,
  spawns: [[2.5, 17], [8.7, 17], [22.3, 14.9]],
}, {
  kaart: kaart(40, 20, 3, [[0, 5]]),
  eigenDingen: {
    steiger: { b: 118, h: 45, vlakken: [[0, 117, 37]] },
    wachthokje: { b: 60, h: 45, vlakken: [[0, 59, 44]] },
    // Ronde 3 (Q): de giek schuiner, je loopt er schuin op (trappen).
    kraan: { b: 238, h: 220, vlakken: [[5, 232, 34], [18, 88, 68], [70, 112, 133]], trappen: [[8, 147, 96, 163], [98, 165, 218, 203]] },
  },
  dingen: [
    { soort: 'steiger', x: 8.7, y: 19.3125 },
    { soort: 'wachthokje', x: 2.3, y: 17 },
    { soort: 'kraan', x: 22.3, y: 19.125 },
  ],
  haakpunten: [{ x: 28.75, y: 8.6, stijl: 'kraanhaak', kabelTot: 6.1 }],   // Q: hoger, anders val je steeds het water in
});

// Station Sloterdijk, 560 x 320 (de eerste schets): drie verdiepingen. Beneden de hal (288) met incheckpalen,
// in het midden twee perrons (224) met roltrappen, bovenin het hoge perron langs het spoor (144) en het blauwe
// NS-bord ertussen. Op het spoor: eerst het waarschuwingslicht, dan een trein die voorbij raast of rustig stopt
// (gevaren/sloterdijk.js). Op de trein kun je niet staan.
export const arena_sloterdijk = basis('Station Sloterdijk', 'arena_sloterdijk', 35, 20, {
  gevaren: sloterdijkGevaren,
  spawns: [[3, 18], [32, 18], [17.5, 9]],
}, {
  kaart: kaart(35, 20, 2),
  eigenDingen: {
    perron_m: { b: 176, h: 12, vlakken: [[0, 175, 11]] },
    perron_b: { b: 560, h: 14, vlakken: [[0, 559, 10]] },
    roltrap_l: { b: 74, h: 59, vlakken: [], trap: [14, 64, 74, 2] },
    roltrap_r: { b: 74, h: 59, vlakken: [], trap: [0, 2, 60, 64] },
    incheckpaal: { b: 10, h: 26, vlakken: [[0, 9, 25]] },
    nsbord: { b: 46, h: 61, vlakken: [[2, 44, 16]] },
  },
  dingen: [
    { soort: 'perron_m', x: 5, y: 14.75 }, { soort: 'perron_m', x: 29, y: 14.75 },
    { soort: 'perron_b', x: 17, y: 9.625 },
    { soort: 'roltrap_l', x: 12.8, y: 18 }, { soort: 'roltrap_r', x: 21.2, y: 18 },
    { soort: 'incheckpaal', x: 3.5, y: 18 }, { soort: 'incheckpaal', x: 30.5, y: 18 },
    { soort: 'nsbord', x: 17, y: 13.44 },
  ],
  haakpunten: [{ x: 8.5, y: 5, stijl: 'lamp' }, { x: 25.5, y: 5, stijl: 'lamp' }],
});

// De Hallen (oude tramremise), 560 x 288. Ronde 3 (Q): veel rustiger. Achterin alleen de bakstenen achterwand
// met boogramen (een laag die langzamer meeschuift, koel en donker); vooraan warm en scherp de WOK-kraam, de
// PANNENKOEK-kraam, de oude rode tram in het midden en de galerijen hoog langs de muren. Hanglampen om aan te
// haken. Geen gimmick (Q 2-12).
export const arena_hallen = basis('De Hallen', 'arena_hallen', 35, 18, {
  spawns: [[2, 16], [33, 16], [17, 10.75]],
}, {
  kaart: kaart(35, 18, 2),
  eigenDingen: {
    wok: { b: 193, h: 112, vlakken: [[8, 185, 110]] },
    pannenkoek: { b: 210, h: 117, vlakken: [[10, 200, 112]] },
    tram: { b: 243, h: 116, vlakken: [[12, 232, 84]] },
    galerij_l: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
    galerij_r: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
  },
  dingen: [
    { soort: 'tram', x: 17, y: 16 },
    { soort: 'wok', x: 5.75, y: 16 }, { soort: 'pannenkoek', x: 27.94, y: 16 },
    { soort: 'galerij_l', x: 2.8, y: 7.3 }, { soort: 'galerij_r', x: 31.2, y: 5.7 },
  ],
  haakpunten: [{ x: 11, y: 5.5, stijl: 'lamp' }, { x: 23, y: 5.5, stijl: 'lamp' }],
});

export const ARENAS = { arena_ring, arena_westerpark, arena_pontsteiger, arena_sloterdijk, arena_hallen };
