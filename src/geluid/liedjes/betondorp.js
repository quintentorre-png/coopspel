// Oost 4: Watergraafsmeer en Betondorp: een eigenwijze fanfaremars, koperklank met oempa-bas. G groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const betondorp = {
  naam: "Oost 4: Watergraafsmeer en Betondorp",
  tempo: 116,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  klank: {'lead': 'koper', 'tweede': 'zacht', 'bas': 'pluk'},
  mix: {'snare': 0.08, 'klap': 0.07, 'hihat': 0.025, 'lead': {'volume': 0.15, 'filter': 1500}},
  delen: {
    intro: {
      akkoorden: ['G', 'D'],
      tweede: 'tsjak', bas: 'polka', drums: 'marcheer',
    },
    A: {
      akkoorden: ['G', 'D', 'G', 'C', 'G', 'D', 'Am', 'D'],
      melodie: `
        G4:4 B4:4 D5:6 B4:2 | A4:4 D5:4 F#5:6 D5:2 | B4:4 D5:4 G5:4 F#5:2 E5:2 | E5:8 C5:8 |
        D5:4 B4:4 G4:4 B4:4 | A4:2 B4:2 C5:2 D5:2 E5:4 F#5:4 | E5:4 C5:4 A4:4 C5:4 | D5:12 r:4`,
      tweede: 'tsjak', bas: 'polka', drums: 'marcheer',
    },
    B: {
      akkoorden: ['C', 'G', 'D', 'G', 'C', 'G', 'D', 'G'],
      melodie: `
        E5:2 E5:2 G5:4 E5:4 C5:4 | D5:2 D5:2 G5:4 D5:4 B4:4 | A4:4 D5:4 F#5:4 A5:4 | G5:8 D5:4 B4:4 |
        C5:4 E5:4 G5:4 C6:4 | B5:4 G5:4 D5:4 B4:4 | A4:4 F#5:2 E5:2 D5:4 C5:4 | B4:8 G4:8`,
      tweede: 'tsjak', bas: 'polka', drums: 'marcheer',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
betondorp.delen.A2 = { ...betondorp.delen.A, tweede: 'echo' };
