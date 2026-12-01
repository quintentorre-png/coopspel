// Oost 5: De Nieuwe Meent: warm en rustig, binnen bij de bewoners: een speeldoos-melodie over een zachte groove. Es groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const meent = {
  naam: "Oost 5: De Nieuwe Meent",
  tempo: 84,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  swing: 0.2,
  klank: {'lead': 'bel', 'tweede': 'zacht', 'bas': 'pluk'},
  mix: {'lead': {'volume': 0.2, 'filter': 2000}, 'tweede': {'volume': 0.07, 'filter': 1600}},
  delen: {
    intro: {
      akkoorden: ['Eb', 'Bb'],
      tweede: 'arpLangzaam', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['Eb', 'Cm', 'Ab', 'Bb', 'Eb', 'Cm', 'Fm', 'Bb'],
      melodie: `
        G5:6 Bb5:2 G5:4 Eb5:4 | Eb5:6 G5:2 C6:8 | C6:4 Bb5:4 Ab5:4 Eb5:4 | F5:12 r:4 |
        G5:4 Bb5:4 Eb6:6 D6:2 | C6:6 Bb5:2 G5:8 | Ab5:4 G5:4 F5:4 C5:4 | D5:8 F5:8`,
      tweede: 'arpLangzaam', bas: 'stap', drums: 'licht',
    },
    B: {
      akkoorden: ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Bb', 'Eb', 'Eb'],
      melodie: `
        Eb5:4 Ab5:4 C6:8 | D6:4 C6:4 Bb5:8 | Bb5:6 G5:2 D5:8 | Eb5:12 r:4 |
        C5:4 Eb5:4 Ab5:4 C6:4 | Bb5:4 D6:4 F5:4 Ab5:4 | G5:16 | r:16`,
      tweede: 'Eb4:8 G4:8 | F4:8 D4:8 | D4:8 Bb3:8 | C4:16 | Ab3:8 C4:8 | D4:8 F4:8 | Eb4:16 | G4:16', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
meent.delen.A2 = { ...meent.delen.A, drums: 'geen' };
