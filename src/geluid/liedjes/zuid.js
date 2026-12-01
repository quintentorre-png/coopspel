// Centraal 3: Zuid: koud en zakelijk tussen de glazen torens: traag, een lage dreun en losse klokslagen. F mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const zuid = {
  naam: "Centraal 3: Zuid",
  tempo: 100,
  klank: {'lead': 'koper', 'tweede': 'bel', 'bas': 'zwaar'},
  mix: {'lead': {'volume': 0.15, 'filter': null}, 'tweede': {'volume': 0.06, 'filter': 3000}},
  delen: {
    intro: {
      akkoorden: ['Fm', 'C'],
      tweede: 'arpLangzaam', bas: 'pedaal', drums: 'dreig',
    },
    A: {
      akkoorden: ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Fm', 'Db', 'C'],
      melodie: `
        C5:8 F5:8 | Ab5:6 G5:2 F5:8 | F5:8 Ab5:4 Db6:4 | C6:8 E5:8 |
        C5:8 F5:4 Ab5:4 | C6:6 Bb5:2 Ab5:8 | Bb5:4 Ab5:4 F5:4 Db5:4 | C5:8 E5:4 G5:4`,
      tweede: 'arpLangzaam', bas: 'pedaal', drums: 'dreig',
    },
    B: {
      akkoorden: ['Bbm', 'Bbm', 'Fm', 'Fm', 'Db', 'Eb', 'C', 'C'],
      melodie: `
        Db6:8 Bb5:8 | F5:6 Db5:2 Bb4:8 | C5:4 F5:4 Ab5:8 | G5:4 F5:4 C5:8 |
        Db5:4 F5:4 Ab5:8 | Eb5:4 G5:4 Bb5:8 | E5:4 G5:4 C6:8 | Bb5:8 G5:8`,
      tweede: 'echo', bas: 'pedaal', drums: 'dreig',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
zuid.delen.A2 = { ...zuid.delen.A, tweede: 'stil' };
