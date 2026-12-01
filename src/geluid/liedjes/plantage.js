// Oost 1: Weesperplein en Plantage: speels en huppelend (swing), marimba-achtige melodie, getokkelde wandelbas. Bes groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const plantage = {
  naam: "Oost 1: Weesperplein en Plantage",
  tempo: 112,
  swing: 0.3,
  klank: {'lead': 'tokkel', 'tweede': 'bel', 'bas': 'pluk'},
  mix: {'lead': {'volume': 0.2, 'filter': 3200}},
  delen: {
    intro: {
      akkoorden: ['Bb', 'F'],
      tweede: 'akkoord', bas: 'wandel', drums: 'licht',
    },
    A: {
      akkoorden: ['Bb', 'Gm', 'Cm', 'F', 'Bb', 'Gm', 'Eb', 'F'],
      melodie: `
        D5:2 F5:2 r:2 D5:2 Bb4:4 C5:2 D5:2 | G5:4 F5:2 D5:2 Bb4:8 |
        C5:2 Eb5:2 r:2 C5:2 G4:4 A4:2 Bb4:2 | C5:4 A4:4 F4:4 r:4 |
        D5:2 F5:2 r:2 D5:2 Bb5:4 A5:2 G5:2 | F5:4 D5:2 Bb4:2 G4:4 Bb4:4 |
        G5:2 F5:2 Eb5:2 D5:2 C5:4 Eb5:4 | C5:4 D5:2 C5:2 A4:8`,
      tweede: 'arpLangzaam', bas: 'wandel', drums: 'licht',
    },
    B: {
      akkoorden: ['Eb', 'F', 'Dm', 'Gm', 'Eb', 'F', 'Bb', 'Bb'],
      melodie: `
        G5:6 Bb5:2 G5:4 Eb5:4 | A5:6 C6:2 A5:4 F5:4 | F5:4 A5:4 D5:4 F5:4 | G5:8 r:4 D5:4 |
        Eb5:2 G5:2 Bb5:2 G5:2 Eb5:4 G5:4 | F5:2 A5:2 C6:2 A5:2 F5:4 Eb5:4 | D5:4 F5:4 Bb5:4 F5:4 | Bb5:8 r:8`,
      tweede: 'echo', bas: 'wandel', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
plantage.delen.A2 = { ...plantage.delen.A, tweede: 'akkoord', drums: 'vol' };
