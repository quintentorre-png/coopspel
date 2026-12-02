// De arena's in West (Q 2-12). Elk is 30 tegels breed en 15 hoog (480 x 240): iets breder dan het scherm.
// Alles wat je ziet is getekend (assets/arena_<naam>/); de tegels zijn onzichtbaar, platforms zijn dingen
// (dingen: alleen van boven, eigenDingen met vlakken in pixels van het plaatje).
// Testen: ?arena=ring (westerpark, pontsteiger, sloterdijk, hallen). Zie src/arena/Arena.js.
import { arena } from './Arena.js';
import { ringGevaren } from './gevaren/ring.js';

const VOL = '##############################';
const LEEG = '                              ';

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

// De Ring: de weg is de vloer. Een portaal met twee grote blauwe borden (loopbrug erop, ladders langs de poten),
// twee kleine routebordjes op palen, en lantaarnpalen om aan te haken.
export const arena_ring = basis('De Ring', 'arena_ring', {
  gevaren: ringGevaren,
  spawns: [[4, 13], [25, 13], [15, 5.5]],
}, {
  kaart: [LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG, LEEG,
    '  P                           ', VOL, VOL],
  eigenDingen: {
    portaal: { b: 304, h: 128, vlakken: [[4, 300, 120]], klim: [[10, 118, 0], [294, 118, 0]] },
    routebord: { b: 40, h: 52, vlakken: [[2, 38, 49]] },
    ringlamp: { b: 22, h: 150, vlakken: [[2, 20, 132]] },
  },
  dingen: [
    { soort: 'portaal', x: 15 }, { soort: 'routebord', x: 9.5 }, { soort: 'routebord', x: 20.5 },
    { soort: 'ringlamp', x: 2 }, { soort: 'ringlamp', x: 28 },
  ],
  haakpunten: [{ x: 1.6, y: 3, stijl: 'lamp' }, { x: 27.4, y: 3, stijl: 'lamp' }, { x: 15, y: 1, stijl: 'lamp' }],
});

export const ARENAS = { arena_ring };
