// De plekken op de kaart van Amsterdam, in de volgorde van het verhaal.
// punt en route zijn echte lengte- en breedtegraden; het spel rekent ze om naar de kaart.
//   stadsdeel  code van het stadsdeel op de kaart (F Nieuw-West, T Zuidoost, M Oost, N Noord, A Centrum)
//
//   level     sleutel in LEVELS (src/levels/alle.js). Bestaat die nog niet, dan staat er "binnenkort".
//   route     het stukje metrolijn dat je op de kaart aflegt om er te komen (van de vorige plek).
//   pontVanaf vanaf dit punt van de route ga je met de pont in plaats van de metro.
//   lucht     kleur van de lucht tijdens de reis: elk stadsdeel een eigen moment van de dag.
//   halte     wat er op het bordje in de metro staat.
//   tekst     wat er tijdens de reis in beeld komt.
export const PLEKKEN = [
  {
    id: 'nieuwwest', level: 'nieuwwest', stadsdeel: 'F', naam: 'Nieuw-West', plek: 'Ru Paré, Slotervaart', sector: 'Het begin',
    punt: [4.826, 52.356], lucht: '#9ec3e6', voertuig: 'metro', halte: 'Volgende halte: Lelylaan',
    route: [[4.900, 52.379], [4.837, 52.389], [4.834, 52.358], [4.826, 52.356]],
    tekst: ['Vandaag is de dag.', 'Bij Ru Paré in Slotervaart wacht iemand op je.', 'De buurt rekent op je!'],
  },
  // Volgorde (Q 30-11): Nieuw-West, Oost (wonen, schildstoot), Zuidoost (energie, bliksem), Noord (voedsel, haak), eindwereld.
  {
    id: 'oost', level: 'wonen', stadsdeel: 'M', naam: 'Oost', plek: 'De Nieuwe Meent', sector: 'Wonen',
    punt: [4.938, 52.352], lucht: '#c8a0d0', voertuig: 'metro', halte: 'Richting Watergraafsmeer',
    route: [[4.826, 52.356], [4.834, 52.358], [4.873, 52.339], [4.917, 52.331], [4.915, 52.346], [4.938, 52.352]],
    tekst: ['Vandaag is de dag.', 'In Oost bouwen buren samen hun eigen huis.', 'Niet iedereen vindt dat leuk...'],
  },
  {
    id: 'zuidoost', level: 'zuidoost1', stadsdeel: 'T', naam: 'Zuidoost', plek: 'De Groene Hub', sector: 'Energie',
    punt: [4.958, 52.298], lucht: '#f2c9a0', voertuig: 'metro', halte: 'Volgende halte: Holendrecht',
    route: [[4.938, 52.352], [4.915, 52.346], [4.917, 52.331], [4.944, 52.312], [4.958, 52.298]],
    tekst: ['Vandaag is de dag.', 'Fossiel & Co pakt de energiecoöps in Zuidoost af.', 'Op naar De Groene Hub!'],
  },
  {
    id: 'noord', level: 'voedsel', stadsdeel: 'N', naam: 'Noord', plek: 'NoordOogst', sector: 'Voedsel',
    punt: [4.935, 52.398], lucht: '#bfe0f0', voertuig: 'pont', halte: 'Pont naar Buiksloterweg', pontVanaf: 5,
    route: [[4.958, 52.298], [4.944, 52.312], [4.917, 52.331], [4.915, 52.346], [4.917, 52.358], [4.900, 52.379], [4.902, 52.386], [4.935, 52.398]],
    tekst: ['Vandaag is de dag.', 'Met de pont naar Noord, waar buren samen eten verbouwen.'],
  },
  {
    // De eindwereld, deel 1 (Q 1-12): met de rankenhaak over het IJ, de val bij Centraal en de jacht tot metro Rokin.
    id: 'centraal', level: 'ij', stadsdeel: 'A', naam: 'Centrum', plek: 'Centraal tot Rokin', sector: 'De val en de jacht',
    punt: [4.900, 52.379], lucht: '#4a4458', voertuig: 'pont', halte: 'Over het IJ, met de rankenhaak', pontVanaf: 0,
    route: [[4.935, 52.398], [4.902, 52.386], [4.900, 52.379]],
    tekst: ['Dit is het moment.', 'Status Quo wacht bij Centraal.', 'Samen zijn we sterker.'],
  },
  {
    // De eindwereld, deel 2 (Q 1-12): de metro van Rokin naar Zuid, en op het plein bij station Zuid de eindbaas.
    id: 'zuid', level: 'centraal3', stadsdeel: 'K', naam: 'Zuid', plek: 'Station Zuid', sector: 'Status Quo',
    punt: [4.873, 52.339], lucht: '#3a3448', voertuig: 'metro', halte: 'Volgende halte: Zuid',
    route: [[4.900, 52.379], [4.893, 52.369], [4.890, 52.360], [4.893, 52.353], [4.892, 52.342], [4.873, 52.339]],
    tekst: ['Dit is het moment.', 'Status Quo wacht op het plein bij Zuid.', 'Samen zijn we sterker.'],
  },
  {
    // Het zwart-witte hoofdstuk (Q 1-12): na de void is dit de enige plek die nog open is (systems/Hoop.js).
    // Westpoort (kantoor en haven) en daarna Ruigoord, waar je Radicale Hoop vindt. Dan kun je terug naar Zuid.
    id: 'westpoort', level: 'westpoort', stadsdeel: 'B', naam: 'Westpoort', plek: 'Westpoort tot Ruigoord', sector: 'Radicale hoop',
    geheim: true,
    punt: [4.790, 52.405], lucht: '#9a9a9a', voertuig: 'metro', halte: 'Volgende halte: Sloterdijk',
    route: [[4.873, 52.339], [4.834, 52.358], [4.837, 52.389], [4.790, 52.405]],
    tekst: ['Maandag.', 'Weer naar kantoor.', 'Dit is normaal.'],
  },
];

// Van lengte- en breedtegraad naar pixels op de kaart (zelfde rekensom als tools/kaart/maak_kaart.py).
export function naarKaart(projectie, [lon, lat]) {
  const p = projectie;
  return { x: Math.round(p.ox + (lon * p.k - p.x0) * p.schaal), y: Math.round(p.oy + (p.y1 - lat) * p.schaal) };
}

export const plekVanLevel = (level) => PLEKKEN.find((p) => p.level === level || p.id === level);

// Welke levels je al gehaald hebt (alleen op dit apparaat).
const SLEUTEL = 'coopspel_gehaald';
export function gehaald() {
  try { return JSON.parse(localStorage.getItem(SLEUTEL) || '[]'); } catch (e) { return []; }
}
// Elke verslagen wereld geeft blijvend een hartje extra (Q, 30-11). Nieuw-West is het begin, geen wereld met een baas,
// dus die telt niet. Met `tot` (een level of plek-id) tellen alleen de werelden die vóór die wereld komen:
// in Zuidoost na Oost heb je dus 7 hartjes, ook als je Zuidoost of Noord al eens gehaald had.
// Q 2-12: geen extra hartje meer per gehaalde wereld. Elke figuur houdt van begin tot eind zijn eigen hartjes
// (De Sterke 8, De Snelle 4, De Schutter 6; systems/Figuren.js).
export const geeftHart = () => false;
export function extraHarten(tot) {
  const lijst = gehaald();
  let werelden = PLEKKEN;
  if (tot) {
    const i = PLEKKEN.findIndex((p) => p.level === tot || p.id === tot);
    if (i >= 0) werelden = PLEKKEN.slice(0, i);
  }
  return werelden.filter((p) => geeftHart(p) && lijst.includes(p.level)).length;
}

export function wisVoortgang() {
  try { localStorage.removeItem(SLEUTEL); } catch (e) { /* geen opslag */ }
}

export function markeerGehaald(level) {
  try {
    const lijst = gehaald();
    if (!lijst.includes(level)) localStorage.setItem(SLEUTEL, JSON.stringify([...lijst, level]));
  } catch (e) { /* geen opslag: niet erg */ }
}
