// Noord 1: het IJ, de pont en het EYE: open en luchtig, als de wind over het IJ. A groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const pont = {
  naam: "Noord 1: het IJ, de pont en het EYE",
  tempo: 112,
  klank: {'lead': 'zacht', 'tweede': 'bel'},
  mix: {'tweede': {'volume': 0.06, 'filter': 2000}},
  delen: {
    intro: {
      akkoorden: ['A', 'E'],
      tweede: 'arp', bas: 'stap', drums: 'intro',
    },
    A: {
      akkoorden: ['A', 'E', 'F#m', 'D', 'A', 'E', 'D', 'E'],
      melodie: `
        E5:4 A5:4 C#6:2 B5:2 A5:4 | B5:8 G#5:4 E5:4 | F#5:4 A5:4 C#6:4 A5:4 | A5:12 r:4 |
        E5:4 A5:4 C#6:2 E6:2 C#6:4 | B5:6 A5:2 G#5:4 E5:4 | F#5:4 A5:4 D6:4 C#6:4 | B5:16`,
      tweede: 'arp', bas: 'stap', drums: 'licht',
    },
    B: {
      akkoorden: ['F#m', 'C#m', 'D', 'A', 'F#m', 'C#m', 'D', 'E'],
      melodie: `
        C#5:8 F#5:4 A5:4 | G#5:8 E5:8 | F#5:4 A5:4 D6:8 | C#6:12 r:4 |
        A5:4 F#5:4 C#5:4 F#5:4 | E5:4 G#5:4 C#6:4 B5:4 | A5:4 F#5:4 D5:4 F#5:4 | E5:8 G#5:8`,
      tweede: 'echo', bas: 'springerig', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
pont.delen.A2 = { ...pont.delen.A, tweede: 'echo', drums: 'vol' };
