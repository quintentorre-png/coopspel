// Noord 2: Noorderpark, Van der Pekbuurt en Mosveld: een volksdans (polka) met fluitje en accordeon. G groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const noorderpark = {
  naam: "Noord 2: Noorderpark, Van der Pekbuurt en Mosveld",
  tempo: 132,
  klank: {'lead': 'fluit', 'tweede': 'orgel', 'bas': 'pluk'},
  mix: {'lead': {'volume': 0.17, 'filter': 3800}, 'tweede': {'volume': 0.04, 'filter': 2000}},
  delen: {
    intro: {
      akkoorden: ['G', 'D'],
      tweede: 'tsjak', bas: 'polka', drums: 'polka',
    },
    A: {
      akkoorden: ['G', 'G', 'D', 'D', 'G', 'G', 'D', 'G'],
      melodie: `
        D5:2 G5:2 B5:2 G5:2 D5:2 G5:2 B5:2 G5:2 | A5:2 B5:2 C6:2 B5:2 A5:4 G5:4 |
        F#5:2 A5:2 D6:2 A5:2 F#5:2 A5:2 D6:2 A5:2 | C6:2 B5:2 A5:2 G5:2 F#5:4 D5:4 |
        D5:2 G5:2 B5:2 G5:2 D5:2 G5:2 B5:2 G5:2 | A5:2 B5:2 C6:2 D6:2 E6:4 D6:4 |
        C6:2 B5:2 A5:2 F#5:2 E5:2 F#5:2 A5:4 | G5:4 D5:4 G4:8`,
      tweede: 'tsjak', bas: 'polka', drums: 'polka',
    },
    B: {
      akkoorden: ['C', 'C', 'G', 'G', 'D', 'D', 'G', 'G'],
      melodie: `
        E5:4 G5:4 C6:6 B5:2 | A5:2 G5:2 E5:2 G5:2 C6:8 | B5:4 D6:4 G5:6 A5:2 | B5:2 A5:2 G5:2 A5:2 B5:8 |
        A5:4 F#5:4 D5:4 F#5:4 | A5:2 B5:2 C6:2 A5:2 F#5:4 D5:4 | G5:2 B5:2 D6:2 B5:2 G5:4 D5:4 | G5:8 r:8`,
      tweede: 'tsjak', bas: 'polka', drums: 'polka',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
noorderpark.delen.A2 = { ...noorderpark.delen.A };
