// Zuidoost 3: Gaasperplas: rustig aan het water: fluit en klokjes, veel ruimte. E groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const gaasperplas = {
  naam: "Zuidoost 3: Gaasperplas",
  tempo: 100,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  klank: {'lead': 'fluit', 'tweede': 'bel'},
  mix: {'lead': {'volume': 0.18, 'filter': 3200}, 'tweede': {'volume': 0.06, 'filter': 3000}},
  delen: {
    intro: {
      akkoorden: ['E', 'B'],
      tweede: 'arpLangzaam', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'],
      melodie: `
        B4:8 E5:4 G#5:4 | G#5:8 E5:8 | A5:6 G#5:2 F#5:4 E5:4 | F#5:12 r:4 |
        G#5:4 B5:4 E6:8 | C#6:6 B5:2 G#5:8 | A5:4 C#6:4 B5:4 A5:4 | F#5:8 D#5:8`,
      tweede: 'arpLangzaam', bas: 'heel', drums: 'licht',
    },
    B: {
      akkoorden: ['A', 'B', 'G#m', 'C#m', 'A', 'B', 'E', 'E'],
      melodie: `
        C#5:4 E5:4 A5:8 | D#5:4 F#5:4 B5:8 | B5:6 G#5:2 D#5:8 | E5:12 r:4 |
        A5:4 G#5:4 F#5:4 E5:4 | D#5:4 E5:4 F#5:4 B5:4 | G#5:16 | E5:8 r:8`,
      tweede: 'echo', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
gaasperplas.delen.A2 = { ...gaasperplas.delen.A, drums: 'geen' };
