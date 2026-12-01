// Minibaas: Mister Money (Zuidoost): gladjes en gehaaid: snelle swingjazz met blazers en een wandelbas. G mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const mistermoney = {
  naam: "Minibaas: Mister Money (Zuidoost)",
  tempo: 150,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  swing: 0.3,
  klank: {'lead': 'koper', 'tweede': 'zacht', 'bas': 'pluk'},
  mix: {'snare': 0.08, 'klap': 0.07, 'hihat': 0.025, 'lead': {'volume': 0.15, 'filter': 1500}},
  delen: {
    intro: {
      akkoorden: ['Gm', 'D'],
      tweede: 'tsjak', bas: 'wandel', drums: 'jazz',
    },
    A: {
      akkoorden: ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'Gm', 'Eb', 'D'],
      melodie: `
        G5:2 Bb5:2 D6:4 C6:2 Bb5:2 G5:4 | A5:2 Bb5:2 A5:2 G5:2 D5:8 | C5:2 Eb5:2 G5:4 F5:2 Eb5:2 C5:4 | D5:4 F#5:4 A5:4 C6:4 |
        G5:2 Bb5:2 D6:4 C6:2 Bb5:2 G5:4 | F5:2 G5:2 Bb5:2 D6:2 C6:4 Bb5:4 | Bb5:4 G5:4 Eb5:4 G5:4 | F#5:8 r:8`,
      tweede: 'tsjak', bas: 'wandel', drums: 'jazz',
    },
    B: {
      akkoorden: ['Cm', 'F', 'Bb', 'Eb', 'Cm', 'D', 'Gm', 'D'],
      melodie: `
        Eb5:4 G5:4 C6:8 | C6:2 A5:2 F5:4 A5:8 | D5:4 F5:4 Bb5:8 | G5:2 Bb5:2 G5:4 Eb5:8 |
        C6:4 Bb5:4 G5:4 Eb5:4 | D5:4 F#5:4 A5:4 C6:4 | Bb5:8 G5:8 | A5:4 F#5:4 D5:8`,
      tweede: 'echo', bas: 'wandel', drums: 'jazz',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
mistermoney.delen.A2 = { ...mistermoney.delen.A };
