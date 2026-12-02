// De arena's in West (Q 2-12). Elk is 30 tegels breed en 15 hoog (480 x 240): iets breder dan het scherm.
// Alles wat je ziet is getekend (assets/arena_<naam>/); de tegels zijn onzichtbaar, platforms zijn dingen
// (dingen: alleen van boven, eigenDingen met vlakken in pixels van het plaatje).
// Testen: ?arena=ring (westerpark, pontsteiger, sloterdijk, hallen). Zie src/arena/Arena.js.
import { arena } from './Arena.js';
import { ringGevaren } from './gevaren/ring.js';
import { westerparkGevaren } from './gevaren/westerpark.js';
import { pontsteigerGevaren } from './gevaren/pontsteiger.js';
import { sloterdijkGevaren } from './gevaren/sloterdijk.js';

const VOL = '##############################';
const LEEG = '                              ';
const leeg = (n) => Array.from({ length: n }, () => LEEG);
// Een rij met vaste grond op de plekken van 'stukken' ([van, tot] in tegels), de rest leeg (water).
const rij = (stukken) => Array.from({ length: 30 }, (_, x) => (stukken.some(([a, b]) => x >= a && x <= b) ? '#' : ' ')).join('');

function basis(naam, art, opzet, extra) {
  return {
    naam, art, pvp: true, geenHerstel: true, geenMaatjes: true, toonNamen: false,
    vaardigheden: { zwaard: true, dubbelsprong: true, schildstoot: true, bliksem: true, haak: true },
    kamers: [{ naam: 'arena', vanX: 0, totX: 29 }],
    tegelsoorten: [{ soort: 'vloer' }],
    onzichtbaar: Array.from({ length: 15 }, (_, y) => ({ vanX: 0, totX: 29, y })),
    systemen: [arena(opzet)],
    ...extra,
  };
}

// De Ring (A10 West): de weg is de vloer. Een portaal met twee blauwe borden (loopbrug erop, ladders in de poten),
// twee routebordjes op palen, en lantaarnpalen langs de weg om aan te haken.
export const arena_ring = basis('De Ring', 'arena_ring', {
  gevaren: ringGevaren,
  spawns: [[4, 13], [25, 13], [15, 5]],
}, {
  kaart: [...leeg(12), '  P                           ', VOL, VOL],
  eigenDingen: {
    portaal: { b: 304, h: 128, vlakken: [[0, 303, 120]], klim: [[7, 120, 0], [296, 120, 0]] },
    routebord: { b: 19, h: 64, vlakken: [[0, 18, 63]] },
    ringlamp: { b: 31, h: 107, vlakken: [[8, 30, 105]] },
    ringlamp_r: { b: 31, h: 107, vlakken: [[0, 22, 105]] },
  },
  dingen: [
    { soort: 'portaal', x: 14.5 }, { soort: 'routebord', x: 8 }, { soort: 'routebord', x: 21 },
    { soort: 'ringlamp', x: 1 }, { soort: 'ringlamp_r', x: 28 },
  ],
  haakpunten: [
    { x: 1.8, y: 7.4, stijl: 'lamp', kabelTot: 6.2 }, { x: 26.7, y: 7.4, stijl: 'lamp', kabelTot: 6.2 },
    { x: 14.5, y: 1.6, stijl: 'lamp' },
  ],
});

// Westerpark: links de oever met de grote plataan (twee takken en de kruin om op te staan), rechts het café van
// de Westergasfabriek (terras en dak). In het midden de vijver met een rieteilandje waar de reiger staat.
export const arena_westerpark = basis('Westerpark', 'arena_westerpark', {
  gevaren: westerparkGevaren,
  spawns: [[3, 13], [26, 13], [6.5, 8.2]],
}, {
  kaart: [...leeg(12), '  P                           ', rij([[0, 8], [14, 15], [22, 29]]), rij([[0, 8], [14, 15], [22, 29]])],
  eigenDingen: {
    plataan: { b: 123, h: 131, vlakken: [[96, 121, 89], [98, 122, 51], [24, 80, 127]] },
    gascafe: { b: 109, h: 107, vlakken: [[0, 26, 52], [28, 64, 94]] },
    rieteiland: { b: 47, h: 32, vlakken: [] },
  },
  dingen: [
    { soort: 'plataan', x: 3.4 }, { soort: 'gascafe', x: 25.6 },
    { soort: 'rieteiland', x: 14.5, y: 13.6, decor: true, diepte: 13 },
  ],
  haakpunten: [{ x: 23.2, y: 6.6, stijl: 'lamp', kabelTot: 6.1 }],
});

// Pontsteiger (Houthavens): de kade met het wachthokje en een oude havenkraan, een brede houten steiger het IJ op.
// De pont legt aan het eind van de steiger aan (zie gevaren/pontsteiger.js).
export const arena_pontsteiger = basis('Pontsteiger', 'arena_pontsteiger', {
  gevaren: pontsteigerGevaren,
  spawns: [[1.5, 12], [15, 12], [3.3, 9.2]],
}, {
  kaart: [...leeg(11), '  P                           ', rij([[0, 6]]), rij([[0, 6]]), rij([[0, 6]])],
  eigenDingen: {
    pontsteiger: { b: 187, h: 45, vlakken: [[0, 186, 37]] },
    wachthokje: { b: 60, h: 45, vlakken: [[0, 59, 44]] },
    havenkraan: { b: 118, h: 176, vlakken: [] },
  },
  dingen: [
    { soort: 'havenkraan', x: 3.2, y: 12, decor: true, diepte: -3 },
    { soort: 'pontsteiger', x: 12.34, y: 14.3125 },
    { soort: 'wachthokje', x: 3.3, y: 12 },
    { soort: 'lamp', x: 17.2, y: 12 },
  ],
  haakpunten: [{ x: 6.4, y: 6, stijl: 'kraanhaak', kabelTot: 1.4 }],
});

// Station Sloterdijk: drie verdiepingen. Beneden de hal (incheckpalen), in het midden twee perrons met roltrappen
// ertussen, bovenin het hoge perron langs het spoor (zie gevaren/sloterdijk.js).
export const arena_sloterdijk = basis('Station Sloterdijk', 'arena_sloterdijk', {
  gevaren: sloterdijkGevaren,
  spawns: [[3, 13], [26, 13], [15, 5.5]],
}, {
  kaart: [...leeg(12), '  P                           ', VOL, VOL],
  eigenDingen: {
    perron_m: { b: 153, h: 10, vlakken: [[0, 152, 9]] },
    perron_b: { b: 480, h: 12, vlakken: [[0, 479, 11]] },
    roltrap_l: { b: 74, h: 59, vlakken: [], trap: [14, 64, 74, 2] },
    roltrap_r: { b: 74, h: 59, vlakken: [], trap: [0, 2, 60, 64] },
    incheckpaal: { b: 10, h: 26, vlakken: [[0, 9, 25]] },
  },
  dingen: [
    { soort: 'perron_m', x: 4.28, y: 9.625 }, { soort: 'perron_m', x: 24.78, y: 9.625 },
    { soort: 'perron_b', x: 14.5, y: 6.25 },
    { soort: 'roltrap_l', x: 10.94 }, { soort: 'roltrap_r', x: 18.56 },
    { soort: 'incheckpaal', x: 4 }, { soort: 'incheckpaal', x: 25 },
  ],
  haakpunten: [{ x: 9.5, y: 1.4, stijl: 'lamp' }, { x: 19.5, y: 1.4, stijl: 'lamp' }],
});

// De Hallen (oude tramremise, Q 2-12: 'prima zoals het vorige ontwerp', geen gimmick): twee kraampjes,
// galerijen langs de muren, een oude tram als decor (het dak is een platform) en hanglampen om aan te haken.
export const arena_hallen = basis('De Hallen', 'arena_hallen', {
  spawns: [[3, 13], [26, 13], [15, 9]],
}, {
  kaart: [...leeg(12), '  P                           ', VOL, VOL],
  eigenDingen: {
    galerij_l: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
    galerij_r: { b: 106, h: 39, vlakken: [[0, 105, 28]] },
    kraam_brood: { b: 75, h: 62, vlakken: [[8, 68, 61]] },
    kraam_koffie: { b: 72, h: 67, vlakken: [[8, 66, 66]] },
    oudetram: { b: 177, h: 66, vlakken: [[14, 164, 48]] },
  },
  dingen: [
    { soort: 'oudetram', x: 14.5, diepte: -2.5 },
    { soort: 'kraam_brood', x: 4.2 }, { soort: 'kraam_koffie', x: 24.8 },
    { soort: 'galerij_l', x: 2.8, y: 8.4 }, { soort: 'galerij_r', x: 26.2, y: 8.4 },
  ],
  haakpunten: [{ x: 8.5, y: 3.2, stijl: 'lamp' }, { x: 20.5, y: 3.2, stijl: 'lamp' }],
});

export const ARENAS = { arena_ring, arena_westerpark, arena_pontsteiger, arena_sloterdijk, arena_hallen };
