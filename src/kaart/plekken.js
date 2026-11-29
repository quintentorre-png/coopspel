// De plekken op de kaart van Amsterdam, in de volgorde van het verhaal.
// x en y zijn pixels op assets/kaart/kaart.png (400x224).
//
//   level     sleutel in LEVELS (src/levels/alle.js). Bestaat die nog niet, dan staat er "binnenkort".
//   route     het stukje metrolijn dat je op de kaart aflegt om er te komen (van de vorige plek).
//   pontVanaf vanaf dit punt van de route ga je met de pont in plaats van de metro.
//   lucht     kleur van de lucht tijdens de reis: elk stadsdeel een eigen moment van de dag.
//   halte     wat er op het bordje in de metro staat.
//   tekst     wat er tijdens de reis in beeld komt.
export const PLEKKEN = [
  {
    id: 'nieuwwest', level: 'nieuwwest', naam: 'Nieuw-West', plek: 'RuParé, Slotervaart', sector: 'Het begin',
    x: 98, y: 152, lucht: '#9ec3e6', voertuig: 'metro', halte: 'Volgende halte: Lelylaan',
    route: [[206, 82], [170, 84], [128, 82], [124, 100], [124, 122], [112, 138], [98, 152]],
    tekst: ['Vandaag is de dag.', 'Bij RuParé in Slotervaart wacht iemand op je.', 'De buurt rekent op je!'],
  },
  {
    id: 'zuidoost', level: 'energie', naam: 'Zuidoost', plek: 'De Groene Hub', sector: 'Energie',
    x: 344, y: 184, lucht: '#f2c9a0', voertuig: 'metro', halte: 'Volgende halte: Holendrecht',
    route: [[98, 152], [118, 160], [124, 172], [136, 180], [190, 182], [250, 184], [300, 192], [330, 188], [344, 184]],
    tekst: ['Vandaag is de dag.', 'Fossiel & Co pakt de energiecoöps in Zuidoost af.', 'Op naar De Groene Hub!'],
  },
  {
    id: 'oost', level: 'wonen', naam: 'Oost', plek: 'De Nieuwe Meent', sector: 'Wonen',
    x: 292, y: 140, lucht: '#c8a0d0', voertuig: 'metro', halte: 'Richting Watergraafsmeer',
    route: [[344, 184], [330, 188], [300, 192], [266, 178], [270, 160], [282, 148], [292, 140]],
    tekst: ['Vandaag is de dag.', 'In Oost bouwen buren samen hun eigen huis.', 'Niet iedereen vindt dat leuk...'],
  },
  {
    id: 'noord', level: 'voedsel', naam: 'Noord', plek: 'NoordOogst', sector: 'Voedsel',
    x: 228, y: 26, lucht: '#bfe0f0', voertuig: 'pont', halte: 'Pont naar Buiksloterweg', pontVanaf: 5,
    route: [[292, 140], [262, 150], [240, 120], [218, 98], [208, 84], [208, 80], [214, 64], [222, 46], [228, 26]],
    tekst: ['Vandaag is de dag.', 'Met de pont naar Noord, waar buren samen eten verbouwen.'],
  },
  {
    id: 'centraal', level: 'greep', naam: 'Centraal', plek: 'Amsterdam Centraal', sector: 'De Greep',
    x: 206, y: 70, lucht: '#4a4458', voertuig: 'pont', halte: 'Pont naar Centraal Station', pontVanaf: 0,
    route: [[228, 26], [222, 46], [214, 62], [206, 70]],
    tekst: ['Dit is het moment.', 'De Greep zit bovenop Centraal.', 'Samen zijn we sterker.'],
  },
];

export const plekVanLevel = (level) => PLEKKEN.find((p) => p.level === level || p.id === level);

// Welke levels je al gehaald hebt (alleen op dit apparaat).
const SLEUTEL = 'coopspel_gehaald';
export function gehaald() {
  try { return JSON.parse(localStorage.getItem(SLEUTEL) || '[]'); } catch (e) { return []; }
}
export function markeerGehaald(level) {
  try {
    const lijst = gehaald();
    if (!lijst.includes(level)) localStorage.setItem(SLEUTEL, JSON.stringify([...lijst, level]));
  } catch (e) { /* geen opslag: niet erg */ }
}
