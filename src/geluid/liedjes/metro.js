// Centraal 2: de metro naar Zuid: opgejaagd in de metro: snelle arpeggio's en een dreunende bas die niet stopt. E mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const metro = {
  naam: "Centraal 2: de metro naar Zuid",
  tempo: 156,
  klank: {'lead': 'zacht', 'tweede': 'tokkel', 'bas': 'zwaar'},
  mix: {'tweede': {'volume': 0.04, 'filter': 2200}, 'bas': {'volume': 0.28}},
  delen: {
    intro: {
      akkoorden: ['Em', 'B'],
      tweede: 'arpSnel', bas: 'pedaal', drums: 'intro',
    },
    A: {
      akkoorden: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B'],
      melodie: `
        E5:4 G5:4 B5:4 G5:4 | A5:4 G5:4 F#5:4 D5:4 | E5:4 G5:4 C6:4 B5:4 | A5:8 F#5:8 |
        B5:4 E6:4 D6:4 B5:4 | G5:4 A5:4 B5:8 | C6:4 B5:4 A5:4 G5:4 | F#5:8 D#5:8`,
      tweede: 'arpSnel', bas: 'pedaal', drums: 'jacht',
    },
    B: {
      akkoorden: ['Am', 'Am', 'Em', 'Em', 'C', 'D', 'B', 'B'],
      melodie: `
        A5:8 C6:8 | B5:8 A5:8 | G5:8 B5:8 | E5:16 |
        C6:4 B5:4 G5:4 E5:4 | D6:4 C6:4 A5:4 F#5:4 | D#5:4 F#5:4 B5:8 | B5:8 r:8`,
      tweede: 'arpSnel', bas: 'drijf', drums: 'jacht',
    },
    C: {   // de metro versnelt
      akkoorden: ['C', 'D', 'Em', 'Em', 'C', 'D', 'B', 'B'],
      melodie: `
        G5:2 A5:2 B5:2 C6:2 B5:4 G5:4 | A5:2 B5:2 C6:2 D6:2 C6:4 A5:4 | B5:4 G5:4 E5:4 G5:4 | B5:16 |
        C6:2 B5:2 A5:2 G5:2 E5:4 G5:4 | D6:2 C6:2 B5:2 A5:2 F#5:4 A5:4 | B5:4 A5:4 F#5:4 D#5:4 | B4:16`,
      tweede: 'echo', bas: 'drijf', drums: 'jacht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A', 'C'],
  lus: 1,
};
