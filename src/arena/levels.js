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

// De Ring (A10 West), 720 x 320: de weg is de vloer (288). Twee portalen op verschillende hoogte met een gat
// ertussen (ladders in de poten), routebordjes op palen, en hoge lantaarnpalen aan de randen (arm om op te staan). Auto's, busjes, vrachtwagens en scooters op echte maat (gevaren/ring.js).
export const arena_ring = basis('De Ring', 'arena_ring', 45, 20, {
  gevaren: ringGevaren,
  spawns: [[5, 18], [40, 18], [12.6, 6.9]],
}, {
  kaart: kaart(45, 20, 2),
  eigenDingen: {
    portaal_l: { b: 220, h: 178, vlakken: [[0, 219, 177]], klim: [[9, 177, 0], [211, 177, 0]] },
    portaal_r: { b: 220, h: 152, vlakken: [[0, 219, 99], [12, 106, 150], [114, 208, 150]], klim: [[9, 99, 0], [211, 99, 0]] },
    routebord: { b: 19, h: 70, vlakken: [[0, 18, 69]] },
    ringlamp: { b: 51, h: 176, vlakken: [[0, 50, 172]], klim: [[8, 172, 0]] },
    ringlamp_r: { b: 51, h: 176, vlakken: [[0, 50, 172]], klim: [[42, 172, 0]] },
  },
  dingen: [
    { soort: 'ringlamp', x: 1.5, y: 18 }, { soort: 'ringlamp_r', x: 42.5, y: 18 },
    { soort: 'routebord', x: 4.4, y: 18 }, { soort: 'routebord', x: 40.1, y: 18 },
    { soort: 'portaal_l', x: 12.6, y: 18 }, { soort: 'portaal_r', x: 31.4, y: 18 },
  ],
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
  spawns: [[2.5, 17], [10.2, 17], [22.3, 14.9]],
}, {
  kaart: kaart(40, 20, 3, [[0, 5]]),
  eigenDingen: {
    steiger: { b: 150, h: 45, vlakken: [[0, 149, 37]] },
    wachthokje: { b: 60, h: 45, vlakken: [[0, 59, 44]] },
    kraan: { b: 238, h: 192, vlakken: [[5, 232, 34], [18, 88, 68], [70, 112, 133], [8, 37, 163], [40, 95, 162], [95, 150, 170], [150, 210, 179]] },
  },
  dingen: [
    { soort: 'steiger', x: 10.2, y: 19.3125 },
    { soort: 'wachthokje', x: 2.3, y: 17 },
    { soort: 'kraan', x: 22.3, y: 19.125 },
  ],
  haakpunten: [{ x: 28.9, y: 11.2, stijl: 'kraanhaak', kabelTot: 7.8 }],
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

// De Hallen (oude tramremise), 560 x 288, zoals de eerste schets: links de WOK-kraam met vuur, rechts de
// PANNENKOEK-kraam, in het midden de oude rode tram, lange tafels vooraan en galerijen hoog langs de muren.
// Hanglampen om aan te haken. Geen gimmick (Q 2-12).
export const arena_hallen = basis('De Hallen', 'arena_hallen', 35, 18, {
  spawns: [[2, 16], [33, 16], [17, 9.35]],
}, {
  kaart: kaart(35, 18, 2),
  eigenDingen: {
    wok: { b: 193, h: 112, vlakken: [[8, 185, 110]] },
    pannenkoek: { b: 210, h: 117, vlakken: [[10, 200, 112]] },
    tram: { b: 243, h: 116, vlakken: [[12, 232, 84]] },
    tafel: { b: 246, h: 70, vlakken: [[2, 244, 52], [18, 118, 28], [128, 228, 28]] },
    galerij_l: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
    galerij_r: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
  },
  dingen: [
    { soort: 'tram', x: 17, y: 14.6, diepte: -2.5 },   // achterin, iets hoger (op de oude remise-sporen achter de tafels)
    { soort: 'wok', x: 5.75, y: 16 }, { soort: 'pannenkoek', x: 27.94, y: 16 },
    { soort: 'tafel', x: 17, y: 16 },
    { soort: 'galerij_l', x: 2.8, y: 7.3 }, { soort: 'galerij_r', x: 31.2, y: 5.7 },
  ],
  haakpunten: [{ x: 11, y: 5.5, stijl: 'lamp' }, { x: 23, y: 5.5, stijl: 'lamp' }],
});

export const ARENAS = { arena_ring, arena_westerpark, arena_pontsteiger, arena_sloterdijk, arena_hallen };
